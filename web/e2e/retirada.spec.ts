import { randomUUID } from "node:crypto";
import { test, expect } from "./fixtures";
import { apiURL, webURL } from "./environment";
import { login } from "./session";

test.use({ taskId: "3855" });

test("Task 3855: retirada persiste, bloqueia agendamentos e preserva histórico e avaliações", async ({ page, browser, request, scenario }, testInfo) => {
  const participantsPath = `/studies/${scenario.studyId}/participants`;
  const withdrawalPath = `/api/studies/${scenario.studyId}/included-participants/${scenario.participantId}/withdrawal`;
  const visitsPath = `/api/studies/${scenario.studyId}/scheduled-visits`;
  const performedId = randomUUID();
  const pendingId = randomUUID();
  const performedPlan = randomUUID();
  const freePlan = randomUUID();
  const activityId = randomUUID();
  const resultId = randomUUID();
  const oldVisitName = "Visita anterior fictícia QA 3855";
  const oldResult = "120/80 fictício QA 3855 — anterior à retirada";
  const { db } = scenario;
  await db.query("BEGIN");
  await db.query(`insert into planned_visits (id, study_id, name, visit_order, relative_day) values
    ($1, $3, $4, 2, 0), ($2, $3, 'Visita futura não agendável QA 3855', 3, 14)`,
  [performedPlan, freePlan, scenario.studyId, oldVisitName]);
  await db.query(`insert into scheduled_visits (id, study_id, included_participant_id, planned_visit_id, scheduled_at, status) values
    ($1, $3, $4, $5, now() - interval '2 days', 'REALIZADA'),
    ($2, $3, $4, $6, now() + interval '7 days', 'AGENDADA')`,
  [performedId, pendingId, scenario.studyId, scenario.participantId, performedPlan, scenario.plannedVisitId]);
  await db.query(`insert into visit_activities (id, study_id, planned_visit_id, name, activity_order)
    values ($1, $2, $3, 'Aferição fictícia QA 3855', 1)`, [activityId, scenario.studyId, performedPlan]);
  await db.query(`insert into visit_evaluation_results (id, scheduled_visit_id, visit_activity_id, planned_visit_id, result_value, notes, recorded_at)
    values ($1, $2, $3, $4, $5, 'Observação preservada QA 3855', now() - interval '1 day')`,
  [resultId, performedId, activityId, performedPlan, oldResult]);
  await db.query(`insert into visit_status_history (id, scheduled_visit_id, previous_status, new_status, changed_by_id, changed_at)
    values ($1, $2, 'AGENDADA', 'REALIZADA', $3, now() - interval '2 days')`,
  [randomUUID(), performedId, scenario.coordinatorId]);
  await db.query("COMMIT");
  const resultsBefore = (await db.query("select * from visit_evaluation_results where id = $1", [resultId])).rows;
  const auditBefore = (await db.query("select * from visit_status_history where scheduled_visit_id = $1", [performedId])).rows;
  let token: string;
  let savedWithdrawal: object[];

  await test.step("Confirmar retirada pela interface e persistência na API/PostgreSQL", async () => {
    await page.goto(participantsPath);
    token = (await login(page, scenario.coordinatorEmail, scenario.password)).token;
    const row = page.getByRole("row").filter({ hasText: scenario.participantName });
    await row.getByRole("button", { name: `Registrar retirada de ${scenario.participantName}`, exact: true }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("button", { name: "Registrar retirada", exact: true })).toBeDisabled();
    await dialog.getByRole("button", { name: "Voltar", exact: true }).click();
    expect((await db.query("select withdrawn_at from included_participants where id = $1", [scenario.participantId])).rows[0].withdrawn_at).toBeNull();
    await row.getByRole("button", { name: `Registrar retirada de ${scenario.participantName}`, exact: true }).click();
    await dialog.getByRole("checkbox").check();
    const responsePromise = page.waitForResponse((response) => response.url().endsWith(withdrawalPath) && response.request().method() === "POST");
    await dialog.getByRole("button", { name: "Registrar retirada", exact: true }).click();
    const response = await responsePromise;
    expect(response.status()).toBe(201);
    expect(await response.json()).toMatchObject({ participantId: scenario.participantId, studyId: scenario.studyId,
      registeredById: scenario.coordinatorId, cancelledVisits: 1 });
    await expect(page.getByRole("status")).toContainText("1 visita agendada foi cancelada");
    await expect(row.getByText("Retirado")).toBeVisible();
    await expect(row.getByRole("button", { name: /Registrar retirada/ })).toHaveCount(0);
    savedWithdrawal = (await db.query("select * from included_participants where id = $1", [scenario.participantId])).rows;
    expect(savedWithdrawal[0]).toMatchObject({ withdrawn_by_id: scenario.coordinatorId, withdrawn_at: expect.any(Date) });
    expect((await db.query("select status from scheduled_visits where id = $1", [pendingId])).rows).toEqual([{ status: "CANCELADA" }]);
    const audit = (await db.query("select previous_status, new_status, changed_by_id from visit_status_history where scheduled_visit_id = $1", [pendingId])).rows;
    expect(audit).toEqual([{ previous_status: "AGENDADA", new_status: "CANCELADA", changed_by_id: scenario.coordinatorId }]);
  });

  await test.step("Rejeitar retirada duplicada e novos agendamentos sem mudar dados gravados", async () => {
    const headers = { Authorization: `Bearer ${token}` };
    const duplicate = await request.post(`${apiURL}${withdrawalPath}`, { headers, data: { reason: "Tentativa duplicada fictícia" } });
    expect(duplicate.status()).toBe(409);
    const schedule = { includedParticipantId: scenario.participantId, plannedVisitId: freePlan,
      scheduledAt: new Date(Date.now() + 8 * 86_400_000).toISOString() };
    expect((await request.post(`${apiURL}${visitsPath}`, { headers, data: schedule })).status()).toBe(422);
    expect((await request.put(`${apiURL}${visitsPath}/${pendingId}`, { headers, data: schedule })).status()).toBe(422);
    expect((await db.query("select * from included_participants where id = $1", [scenario.participantId])).rows).toEqual(savedWithdrawal);
    expect((await db.query("select count(*)::int as count from scheduled_visits where included_participant_id = $1", [scenario.participantId])).rows[0].count).toBe(2);
    expect((await db.query("select count(*)::int as count from visit_status_history where scheduled_visit_id = $1", [pendingId])).rows[0].count).toBe(1);
  });

  await test.step("Recarregar, autenticar novamente e verificar retirada e bloqueio na interface", async () => {
    await page.reload();
    await login(page, scenario.coordinatorEmail, scenario.password);
    const row = page.getByRole("row").filter({ hasText: scenario.participantName });
    await expect(row.getByText("Retirado")).toBeVisible();
    const screenshot = testInfo.outputPath("retirada-persistida.png");
    await page.screenshot({ path: screenshot, fullPage: true });
    await testInfo.attach("retirada-persistida", { path: screenshot, contentType: "image/png" });
    await page.goto(`/studies/${scenario.studyId}/scheduling/new`);
    await login(page, scenario.coordinatorEmail, scenario.password);
    await expect(page.getByText("Todos os participantes deste estudo foram retirados.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Agendar visita", exact: true })).toHaveCount(0);
    const blocked = testInfo.outputPath("agendamento-bloqueado.png");
    await page.screenshot({ path: blocked, fullPage: true });
    await testInfo.attach("agendamento-bloqueado", { path: blocked, contentType: "image/png" });
  });

  await test.step("Pesquisador consulta histórico e avaliação anterior, preservados após retirada", async () => {
    const context = await browser.newContext({ baseURL: webURL, locale: "pt-BR", timezoneId: "America/Sao_Paulo" });
    try {
      const researcher = await context.newPage();
      await researcher.goto(participantsPath);
      await login(researcher, scenario.researcherEmail, scenario.password);
      const row = researcher.getByRole("row").filter({ hasText: scenario.participantName });
      await expect(row.getByText("Retirado")).toBeVisible();
      await expect(row.getByRole("button")).toHaveCount(0);
      await row.getByRole("link", { name: `Ver histórico de ${scenario.participantName}`, exact: true }).click();
      const performed = researcher.getByRole("article").filter({ hasText: oldVisitName });
      await expect(performed.locator("header").getByText("Realizada")).toBeVisible();
      await expect(performed.getByText(oldResult, { exact: true })).toBeVisible();
      await expect(performed.getByText("Observação preservada QA 3855", { exact: false })).toBeVisible();
      const cancelled = researcher.getByRole("article").filter({ hasText: scenario.visitName });
      await expect(cancelled.locator("header").getByText("Cancelada")).toBeVisible();
      await expect(researcher.getByRole("article")).toHaveCount(2);
      expect((await db.query("select * from visit_evaluation_results where id = $1", [resultId])).rows).toEqual(resultsBefore);
      expect((await db.query("select * from visit_status_history where scheduled_visit_id = $1", [performedId])).rows).toEqual(auditBefore);
      const screenshot = testInfo.outputPath("historico-preservado.png");
      await researcher.screenshot({ path: screenshot, fullPage: true });
      await testInfo.attach("historico-preservado", { path: screenshot, contentType: "image/png" });
    } finally {
      await context.close();
    }
  });
});

test("Task 3855: segunda confirmação em tela desatualizada recebe 409 sem falso sucesso", async ({ page, browser, scenario }, testInfo) => {
  const path = `/studies/${scenario.studyId}/participants`;
  const withdrawalPath = `/api/studies/${scenario.studyId}/included-participants/${scenario.participantId}/withdrawal`;
  const staleContext = await browser.newContext({ baseURL: webURL, locale: "pt-BR", timezoneId: "America/Sao_Paulo" });
  try {
    const stale = await staleContext.newPage();
    for (const actor of [page, stale]) {
      await actor.goto(path);
      await login(actor, scenario.coordinatorEmail, scenario.password);
      await actor.getByRole("button", { name: `Registrar retirada de ${scenario.participantName}`, exact: true }).click();
      await actor.getByRole("dialog").getByRole("checkbox").check();
    }
    const first = page.waitForResponse((response) => response.url().endsWith(withdrawalPath) && response.request().method() === "POST");
    await page.getByRole("dialog").getByRole("button", { name: "Registrar retirada", exact: true }).click();
    expect((await first).status()).toBe(201);
    const before = (await scenario.db.query("select * from included_participants where id = $1", [scenario.participantId])).rows;
    const duplicate = stale.waitForResponse((response) => response.url().endsWith(withdrawalPath) && response.request().method() === "POST");
    await stale.getByRole("dialog").getByRole("button", { name: "Registrar retirada", exact: true }).click();
    expect((await duplicate).status()).toBe(409);
    await expect(stale.getByRole("alert")).toContainText("O participante já foi retirado do estudo");
    await expect(stale.getByText(/registrada com sucesso/)).toHaveCount(0);
    expect((await scenario.db.query("select * from included_participants where id = $1", [scenario.participantId])).rows).toEqual(before);
    const screenshot = testInfo.outputPath("duplicidade-409.png");
    await stale.screenshot({ path: screenshot, fullPage: true });
    await testInfo.attach("duplicidade-409", { path: screenshot, contentType: "image/png" });
    await stale.getByRole("dialog").getByRole("button", { name: "Voltar", exact: true }).click();
    const row = stale.getByRole("row").filter({ hasText: scenario.participantName });
    await expect(row.getByText("Retirado")).toBeVisible();
    await expect(row.getByRole("button")).toHaveCount(0);
  } finally {
    await staleContext.close();
  }
});
