import { randomUUID } from "node:crypto";
import type { APIRequestContext } from "@playwright/test";
import { apiURL } from "./environment";
import { expect, test } from "./fixtures";
import { login } from "./session";
import { androidEnabled, runAndroid } from "./android-runner";

async function authenticate(request: APIRequestContext, email: string, password: string) {
  const response = await request.post(`${apiURL}/api/auth/login`, { data: { email, password } });
  expect(response.status(), email).toBe(200);
  return { Authorization: `Bearer ${(await response.json()).token}` };
}

test.use({ taskId: "4204", withEmptyStudy: true });

test("#4201 #4195 — relatório e indicadores por estudo, atualização, autorização e impressão", async ({ page, request, scenario }, testInfo) => {
  const { db, studyId, emptyStudyId, participantId, plannedVisitId, studyTitle, emptyStudyTitle } = scenario;
  const visit = randomUUID();
  await db.query(`insert into scheduled_visits (id, study_id, included_participant_id, planned_visit_id, scheduled_at, status)
    values ($1, $2, $3, $4, now() + interval '2 days', 'AGENDADA')`, [visit, studyId, participantId, plannedVisitId]);
  const indicators = (id: string) => `${apiURL}/api/studies/${id}/indicators`;
  const report = (id: string) => `${apiURL}/api/studies/${id}/reports/recruitment-follow-up`;

  await page.goto("/reports");
  const { token } = await login(page, scenario.coordinatorEmail, scenario.password);
  const headers = { Authorization: `Bearer ${token}` };
  const selection = page.getByRole("combobox", { name: /Estudo/ });
  const print = page.getByRole("button", { name: /Imprimir/ });
  await expect(print).toBeDisabled();

  for (const [id, title, count] of [[studyId, studyTitle, 1], [emptyStudyId, emptyStudyTitle, 0], [studyId, studyTitle, 1]] as const) {
    const selectedReport = page.waitForResponse(report(id));
    await selection.selectOption(id);
    const response = await selectedReport;
    expect(response.status()).toBe(200);
    const reportData = await response.json();
    const result = await request.get(indicators(id), { headers });
    expect(result.status()).toBe(200);
    const data = await result.json();
    expect(data).toMatchObject({ studyId: id, candidates: { total: count },
      participants: { totalIncluded: count, active: count, withdrawn: 0 },
      visits: { total: count, scheduled: count, completed: 0, absent: 0, cancelled: 0 } });
    expect(reportData).toMatchObject({ studyId: id,
      recruitment: { candidates: count, eligible: count, ineligible: 0, pendingEligibility: 0,
        consented: count, included: count, activeParticipants: count, withdrawn: 0 },
      followUp: { plannedVisits: count, scheduledVisits: count, pendingVisits: count,
        completedVisits: 0, absentVisits: 0, cancelledVisits: 0 } });
    const article = page.getByRole("article");
    await expect(article.getByText(title, { exact: true })).toBeVisible();
    if (count) {
      for (const label of ["Candidatos cadastrados", "Elegíveis", "Com consentimento aceito", "Incluídos no estudo",
        "Visitas previstas no protocolo", "Visitas agendadas", "Pendentes (ainda agendadas)", "Participantes ativos"]) {
        await expect(article.getByRole("row").filter({ hasText: label }).getByRole("cell", { name: "1", exact: true })).toBeVisible();
      }
      expect(reportData.visitsByProtocol).toEqual([expect.objectContaining({ plannedVisitId, scheduled: 1, pending: 1 })]);
    } else {
      await expect(article.getByText(/ainda não tem registros/)).toBeVisible();
      expect(reportData.visitsByProtocol).toEqual([]);
    }
    await page.evaluate(() => {
      document.body.dataset.qaPrinted = "0";
      window.print = () => { document.body.dataset.qaPrinted = "1"; };
    });
    await print.click();
    await expect(page.locator("body")).toHaveAttribute("data-qa-printed", "1");
    await page.emulateMedia({ media: "print" });
    await expect(print).toBeHidden();
    await expect(article.getByText(title, { exact: true })).toBeVisible();
    await testInfo.attach(`impressao-${count}-${testInfo.attachments.length}`, {
      body: await page.pdf({ format: "A4", printBackground: true }), contentType: "application/pdf",
    });
    await page.emulateMedia({ media: "screen" });
    console.log("RF21/RF22", JSON.stringify({ title, data, reportData }));
  }

  await db.query("update scheduled_visits set status = 'REALIZADA' where id = $1", [visit]);
  const updated = await request.get(indicators(studyId), { headers });
  expect(updated.status()).toBe(200);
  const updatedData = await updated.json();
  expect(updatedData.visits).toMatchObject({ total: 1, scheduled: 0, completed: 1 });
  const other = page.waitForResponse(report(emptyStudyId));
  await selection.selectOption(emptyStudyId);
  expect((await other).status()).toBe(200);
  const refreshed = page.waitForResponse(report(studyId));
  await selection.selectOption(studyId);
  const refreshedReport = await (await refreshed).json();
  expect(refreshedReport.followUp).toMatchObject({ scheduledVisits: 1, completedVisits: 1, pendingVisits: 0 });
  await expect(page.getByRole("row").filter({
    has: page.getByRole("rowheader", { name: "Realizadas", exact: true }),
  }).getByRole("cell", { name: "1", exact: true })).toBeVisible();
  console.log("RF21/RF22 atualização", JSON.stringify({ updatedData, refreshedReport }));

  for (const [email, status] of [[scenario.researcherEmail, 200], [scenario.adminEmail, 200],
    [scenario.outsiderEmail, 403], [scenario.participantEmail, 403]] as const) {
    const actor = await authenticate(request, email, scenario.password);
    expect((await request.get(indicators(studyId), { headers: actor })).status(), email).toBe(status);
    expect((await request.get(report(studyId), { headers: actor })).status(), email).toBe(status);
  }
  expect((await request.get(indicators(studyId))).status()).toBe(401);
  expect((await request.get(report(studyId))).status()).toBe(401);
  await page.goto(`/reports?studyId=${studyId}`);
  await login(page, scenario.outsiderEmail, scenario.password);
  await expect(page.getByText("Estudo não encontrado ou sem acesso.")).toBeVisible();
  await expect(print).toBeDisabled();
});

test("#4189 — participante solicita e coordenação decide pela web", async ({ page, request, scenario }, testInfo) => {
  if (androidEnabled) test.setTimeout(900_000);
  const participant = await authenticate(request, scenario.participantEmail, scenario.password);
  const researcher = await authenticate(request, scenario.researcherEmail, scenario.password);
  const access = `${apiURL}/api/studies/${scenario.studyId}`;
  const visits = await Promise.all(["Confirmação", "Aprovação", "Rejeição"].map(async (name, index) => {
    const plan = randomUUID();
    const id = randomUUID();
    const original = new Date(Date.now() + (index + 2) * 86_400_000);
    original.setUTCHours(14, 0, 0, 0);
    await scenario.db.query("insert into planned_visits(id, study_id, name, visit_order, relative_day) values ($1,$2,$3,$4,$4)",
      [plan, scenario.studyId, name, index + 2]);
    await scenario.db.query(`insert into scheduled_visits(id, study_id, included_participant_id, planned_visit_id, scheduled_at, status)
      values ($1,$2,$3,$4,$5,'AGENDADA')`, [id, scenario.studyId, scenario.participantId, plan, original]);
    return { id, name, original };
  }));
  const confirmation = `${apiURL}/api/me/visits/${visits[0].id}/confirmation`;
  expect((await request.post(confirmation, { headers: researcher })).status()).toBe(403);
  const signIn = { action: "login" as const, email: scenario.participantEmail, password: scenario.password };
  if (androidEnabled) {
    await runAndroid(testInfo, "rf19-confirmacao", [
      signIn,
      { action: "tap", target: "Minhas Visitas" },
      { action: "tap", target: `confirm-visit-${visits[0].id}`, scroll: true },
    ]);
  } else {
    expect((await request.post(confirmation, { headers: participant })).status()).toBe(201);
  }
  expect((await request.post(confirmation, { headers: participant })).status()).toBe(409);
  expect((await request.get(confirmation, { headers: participant })).status()).toBe(200);

  await page.goto(`/studies/${scenario.studyId}/scheduling`);
  const { token } = await login(page, scenario.coordinatorEmail, scenario.password);
  const coordinator = { Authorization: `Bearer ${token}` };
  const row = (name: string) => page.getByRole("row").filter({ has: page.getByText(name, { exact: true }) });
  await expect(row(visits[0].name).getByText(/Presença confirmada/)).toBeVisible();

  const timeZone = process.env.QA_ANDROID_TIME_ZONE ?? "America/Sao_Paulo";
  const mobileDate = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone });
  const decided: { id: string; status: string; date: string }[] = [];
  for (const [visit, approve] of [[visits[1], true], [visits[2], false]] as const) {
    const requested = new Date(visit.original.getTime() + 3 * 86_400_000).toISOString();
    const url = `${apiURL}/api/me/visits/${visit.id}/reschedule-requests`;
    const data = { proposedAt: requested, reason: "Conflito fictício de horário" };
    let id: string;
    if (androidEnabled) {
      const [date, time] = mobileDate.format(new Date(requested)).split(", ");
      await runAndroid(testInfo, `rf19-solicitacao-${visit.id}`, [
        { action: "tap", target: `open-reschedule-${visit.id}`, scroll: true },
        { action: "input", target: `reschedule-date-${visit.id}`, value: date, scroll: true },
        { action: "input", target: `reschedule-time-${visit.id}`, value: time, scroll: true },
        { action: "tap", target: `submit-reschedule-${visit.id}`, scroll: true },
        { action: "check", name: "01-reagendamento-pendente", within: `visit-card-${visit.id}`,
          visible: ["Reagendamento: Pendente."], scroll: true },
      ]);
      const mine = await request.get(`${apiURL}/api/me/reschedule-requests`, { headers: participant });
      expect(mine.status()).toBe(200);
      const matches = (await mine.json()).filter((item: { scheduledVisitId: string }) => item.scheduledVisitId === visit.id);
      expect(matches).toEqual([expect.objectContaining({ id: expect.any(String), status: "PENDENTE" })]);
      expect(new Date(matches[0].proposedAt).toISOString()).toBe(requested);
      id = matches[0].id;
    } else {
      const created = await request.post(url, { headers: participant, data });
      expect(created.status()).toBe(201);
      ({ id } = await created.json());
    }
    expect((await request.post(url, { headers: participant, data })).status()).toBe(409);
    const process = `${access}/reschedule-requests/${id}/process`;
    const decision = { decision: approve ? "APROVAR" : "REJEITAR" };
    expect((await request.patch(process, { headers: researcher, data: decision })).status()).toBe(403);
    expect((await request.patch(process, { headers: participant, data: decision })).status()).toBe(403);
    await page.reload();
    await login(page, scenario.coordinatorEmail, scenario.password);
    await row(visit.name).getByRole("button", { name: "Processar solicitação" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("radio", { name: approve ? "Aprovar reagendamento" : "Rejeitar solicitação" }).check();
    await dialog.getByRole("checkbox").check();
    const processed = page.waitForResponse((response) => response.url() === process && response.request().method() === "PATCH");
    await dialog.getByRole("button", { name: "Confirmar decisão" }).click();
    const response = await processed;
    expect(response.status(), await response.text()).toBe(200);
    const status = approve ? "APROVADA" : "REJEITADA";
    await expect(row(visit.name).getByText(approve ? "Reagendamento aprovado" : "Reagendamento rejeitado")).toBeVisible();
    expect((await request.patch(process, { headers: coordinator, data: decision })).status()).toBe(409);
    const mine = await request.get(`${apiURL}/api/me/reschedule-requests`, { headers: participant });
    expect(mine.status()).toBe(200);
    expect(await mine.json()).toContainEqual(expect.objectContaining({ id, status }));
    const portal = await request.get(`${apiURL}/api/me/visits`, { headers: participant });
    expect(portal.status()).toBe(200);
    const displayed = (await portal.json()).upcoming.find((item: { scheduledVisitId: string }) => item.scheduledVisitId === visit.id);
    const expectedDate = approve ? requested : visit.original.toISOString();
    expect(new Date(displayed.scheduledAt).toISOString()).toBe(expectedDate);
    const webDate = new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo",
    }).format(new Date(expectedDate));
    await expect(row(visit.name).getByText(webDate, { exact: true })).toBeVisible();
    const saved = await scenario.db.query("select scheduled_at from scheduled_visits where id = $1", [visit.id]);
    expect(saved.rows[0].scheduled_at.toISOString()).toBe(expectedDate);
    decided.push({ id: visit.id, status: approve ? "Aprovada" : "Rejeitada", date: expectedDate });
    console.log("RF19", JSON.stringify({ name: visit.name, status, previous: visit.original, current: expectedDate }));
  }
  if (androidEnabled) await runAndroid(testInfo, "rf19-decisoes-no-app", [
    { action: "logout" }, signIn,
    { action: "tap", target: "Minhas Visitas" },
    ...decided.sort((a, b) => a.date.localeCompare(b.date))
      .map((visit, index) => ({ action: "check" as const, name: `0${index + 1}-data-e-decisao`,
      within: `visit-card-${visit.id}`, scroll: true,
      visible: [`Reagendamento: ${visit.status}.`, `Data e horário: ${mobileDate.format(new Date(visit.date))}`] })),
    { action: "logout" },
  ]);
  await testInfo.attach("rf19-decisoes-web", { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });
});

test("#4199 — rejeição, reenvio, efetivação web e histórico preservado", async ({ page, request, scenario }, testInfo) => {
  if (androidEnabled) test.setTimeout(540_000);
  const { db, studyId, participantId, plannedVisitId } = scenario;
  const historicPlan = randomUUID();
  const historic = randomUUID();
  const pending = randomUUID();
  const activity = randomUUID();
  await db.query("update studies set participant_limit = 1 where id = $1", [studyId]);
  await db.query("insert into planned_visits(id, study_id, name, visit_order, relative_day) values ($1,$2,'Visita anterior fictícia',2,0)",
    [historicPlan, studyId]);
  await db.query(`insert into scheduled_visits(id, study_id, included_participant_id, planned_visit_id, scheduled_at, status)
    values ($1,$3,$4,$5,now() - interval '2 days','REALIZADA'), ($2,$3,$4,$6,now() + interval '2 days','AGENDADA')`,
  [historic, pending, studyId, participantId, historicPlan, plannedVisitId]);
  await db.query("insert into visit_activities(id, study_id, planned_visit_id, name, activity_order) values ($1,$2,$3,'Aferição fictícia',1)",
    [activity, studyId, historicPlan]);
  await db.query(`insert into visit_evaluation_results(id, scheduled_visit_id, visit_activity_id, planned_visit_id, result_value, recorded_at)
    values ($1,$2,$3,$4,'Resultado fictício QA',now())`, [randomUUID(), historic, activity, historicPlan]);
  const evaluation = async () => (await db.query("select * from visit_evaluation_results where scheduled_visit_id = $1", [historic])).rows;
  const original = await evaluation();
  const snapshot = async () => ({
    inclusion: (await db.query("select withdrawn_at, withdrawn_by_id from included_participants where id = $1", [participantId])).rows[0],
    visits: (await db.query("select status from scheduled_visits where id = any($1::uuid[]) order by scheduled_at", [[historic, pending]])).rows.map(row => row.status),
  });
  const initial = await snapshot();
  expect(initial).toEqual({ inclusion: { withdrawn_at: null, withdrawn_by_id: null }, visits: ["REALIZADA", "AGENDADA"] });
  const participant = await authenticate(request, scenario.participantEmail, scenario.password);
  const researcher = await authenticate(request, scenario.researcherEmail, scenario.password);
  const url = `${apiURL}/api/participant/studies/${studyId}/withdrawal-requests`;
  const data = { reason: "Retirada fictícia exclusiva para QA" };
  expect((await request.post(url, { headers: researcher, data })).status()).toBe(403);
  const signIn = { action: "login" as const, email: scenario.participantEmail, password: scenario.password };
  if (androidEnabled) await runAndroid(testInfo, "rf20-solicitacao-no-app", [
    signIn,
    { action: "tap", target: `withdrawal-open-${studyId}`, scroll: true },
    { action: "tap", target: `withdrawal-submit-${studyId}` },
    { action: "check", name: "01-retirada-pendente", visible: ["Solicitação de retirada pendente de análise."],
      absent: ["Participação encerrada"], scroll: true },
  ]);
  const created = androidEnabled
    ? await request.get(`${url}/me`, { headers: participant })
    : await request.post(url, { headers: participant, data });
  expect(created.status()).toBe(androidEnabled ? 200 : 201);
  let pendingRequest = await created.json();
  expect(pendingRequest.status).toBe("PENDENTE");
  expect(await snapshot()).toEqual(initial);
  expect((await request.post(url, { headers: participant, data })).status()).toBe(409);
  let process = `${apiURL}/api/studies/${studyId}/withdrawal-requests/${pendingRequest.id}/process`;
  const decision = { decision: "APROVAR" };
  expect((await request.patch(process, { headers: researcher, data: decision })).status()).toBe(403);
  expect((await request.patch(process, { headers: participant, data: decision })).status()).toBe(403);

  await page.goto(`/studies/${studyId}/participants`);
  const { token } = await login(page, scenario.coordinatorEmail, scenario.password);
  const row = page.getByRole("row").filter({ hasText: scenario.participantName });
  const processButton = row.getByRole("button", { name: `Processar solicitação de ${scenario.participantName}` });
  await expect(processButton).toBeVisible();
  await testInfo.attach("rf20-pendente", { body: await row.screenshot(), contentType: "image/png" });
  await processButton.click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: "Rejeitar solicitação" }).check();
  await dialog.getByRole("checkbox").check();
  const rejectedResponse = page.waitForResponse((response) => response.url() === process && response.request().method() === "PATCH");
  await dialog.getByRole("button", { name: "Confirmar decisão" }).click();
  expect((await rejectedResponse).status()).toBe(200);
  await expect(row.getByText("Solicitação rejeitada", { exact: true })).toBeVisible();
  expect(await snapshot()).toEqual(initial);
  const rejectedId = pendingRequest.id;
  if (androidEnabled) await runAndroid(testInfo, "rf20-rejeicao-reenvio", [
    { action: "logout" }, signIn,
    { action: "check", name: "01-rejeitada-com-reenvio", visible: ["Solicitação de retirada rejeitada.", `withdrawal-open-${studyId}`], scroll: true },
    { action: "tap", target: `withdrawal-open-${studyId}`, scroll: true },
    { action: "tap", target: `withdrawal-submit-${studyId}` },
    { action: "check", name: "02-nova-pendencia", visible: ["Solicitação de retirada pendente de análise."], absent: ["Participação encerrada"], scroll: true },
  ]);
  const resubmitted = androidEnabled
    ? await request.get(`${url}/me`, { headers: participant })
    : await request.post(url, { headers: participant, data });
  expect(resubmitted.status()).toBe(androidEnabled ? 200 : 201);
  pendingRequest = await resubmitted.json();
  expect(pendingRequest).toMatchObject({ status: "PENDENTE" });
  expect(pendingRequest.id).not.toBe(rejectedId);
  expect(await snapshot()).toEqual(initial);
  expect((await request.post(url, { headers: participant, data })).status()).toBe(409);
  process = `${apiURL}/api/studies/${studyId}/withdrawal-requests/${pendingRequest.id}/process`;
  await page.reload();
  await login(page, scenario.coordinatorEmail, scenario.password);
  await expect(processButton).toBeVisible();
  await processButton.click();
  await dialog.getByRole("radio", { name: "Efetivar retirada" }).check();
  await dialog.getByRole("checkbox").check();
  const processed = page.waitForResponse((response) => response.url() === process && response.request().method() === "PATCH");
  await dialog.getByRole("button", { name: "Confirmar decisão" }).click();
  const response = await processed;
  expect(response.status(), await response.text()).toBe(200);
  expect(await response.json()).toMatchObject({ status: "EFETIVADA", cancelledVisits: 1 });
  await expect(row.getByRole("cell", { name: /^Retirado em / })).toBeVisible();
  await expect(row.getByText("Solicitação efetivada", { exact: true })).toBeVisible();
  expect((await request.patch(process, { headers: { Authorization: `Bearer ${token}` }, data: decision })).status()).toBe(409);
  const mine = await request.get(`${url}/me`, { headers: participant });
  expect(mine.status()).toBe(200);
  expect(await mine.json()).toMatchObject({ id: pendingRequest.id, status: "EFETIVADA" });
  const history = await db.query("select id, status from participant_withdrawal_requests where included_participant_id = $1 order by requested_at", [participantId]);
  expect(history.rows).toEqual([{ id: rejectedId, status: "REJEITADA" }, { id: pendingRequest.id, status: "EFETIVADA" }]);
  const final = await snapshot();
  expect(final).toEqual({
    inclusion: { withdrawn_at: expect.any(Date), withdrawn_by_id: scenario.coordinatorId },
    visits: ["REALIZADA", "CANCELADA"],
  });
  expect(await evaluation()).toEqual(original);
  if (androidEnabled) await runAndroid(testInfo, "rf20-efetivada-no-app", [
    { action: "logout" }, signIn,
    { action: "check", name: "01-retirada-efetivada", visible: ["Retirada efetivada.", "Participação encerrada"],
      absent: [`withdrawal-open-${studyId}`], scroll: true },
    { action: "tap", target: "Minhas Visitas" },
    { action: "check", name: "02-pendente-cancelada", within: `visit-card-${pending}`,
      visible: [scenario.visitName, "Cancelada"], scroll: true },
    { action: "check", name: "03-visita-realizada-preservada", within: `visit-card-${historic}`,
      visible: ["Visita anterior fictícia", "Realizada"], scroll: true },
    { action: "logout" },
  ]);
  await testInfo.attach("rf20-efetivada", { body: await row.screenshot(), contentType: "image/png" });
  console.log("RF20", JSON.stringify({ initial, requested: pendingRequest.status, final, preservedEvaluations: original.length }));

  await page.getByRole("link", { name: "Painel", exact: true }).click();
  await page.getByRole("combobox", { name: /Estudo/ }).selectOption(studyId);
  const occupancy = page.getByRole("region", { name: "Ocupação das vagas" });
  await expect(occupancy.getByText("1 de 1 vaga ocupada")).toBeVisible();
  await expect(occupancy.getByText("Restam 0 vagas")).toBeVisible();
  await expect(occupancy.getByText("100%")).toBeVisible();
  await expect(occupancy.getByText(/0 ativos · 1 retirado/)).toBeVisible();

  await page.getByRole("link", { name: "Relatórios", exact: true }).click();
  await page.getByRole("combobox", { name: /Estudo/ }).selectOption(studyId);
  const participation = page.getByRole("region", { name: "Participação e retiradas" });
  await expect(participation.getByRole("row", { name: /^Participantes ativos/ })
    .getByRole("cell", { name: "0", exact: true })).toBeVisible();
  await expect(participation.getByRole("row", { name: /^Retiradas registradas/ })
    .getByRole("cell", { name: "1", exact: true })).toBeVisible();
});

test("#3861 #3866 — isolamento de duas contas, atualização e histórico", async ({ request, scenario }, testInfo) => {
  if (androidEnabled) test.setTimeout(540_000);
  const { db, studyId, emptyStudyId, participantId, plannedVisitId } = scenario;
  const userB = randomUUID();
  const candidateB = randomUUID();
  const inclusionB = randomUUID();
  const visit = randomUUID();
  const emailB = `e2e-b-${userB}@example.test`;
  const url = `${apiURL}/api/me`;
  try {
    await db.query(`insert into users(id, name, email, password_hash, role)
      select $1, 'Participante fictício B', $2, password_hash, 'PARTICIPANTE' from users where email = $3`,
    [userB, emailB, scenario.participantEmail]);
    await db.query("insert into candidates(id, study_id, code, name) values ($1,$2,$3,'Participante fictício B')",
      [candidateB, emptyStudyId, userB.slice(0, 12)]);
    await db.query("insert into included_participants(id, study_id, candidate_id, user_id) values ($1,$2,$3,$4)",
      [inclusionB, emptyStudyId, candidateB, userB]);
    await db.query(`insert into scheduled_visits(id, study_id, included_participant_id, planned_visit_id, scheduled_at, status)
      values ($1,$2,$3,$4,now() + interval '2 days','AGENDADA')`, [visit, studyId, participantId, plannedVisitId]);
    const a = await authenticate(request, scenario.participantEmail, scenario.password);
    const b = await authenticate(request, emailB, scenario.password);
    for (const [headers, ownStudy] of [[a, studyId], [b, emptyStudyId], [a, studyId]] as const) {
      const studies = await request.get(`${url}/studies`, { headers });
      expect(studies.status()).toBe(200);
      expect(await studies.json()).toEqual([expect.objectContaining({ studyId: ownStudy })]);
    }
    expect((await request.get(`${url}/studies`)).status()).toBe(401);
    const professional = await authenticate(request, scenario.coordinatorEmail, scenario.password);
    expect((await request.get(`${url}/visits`, { headers: professional })).status()).toBe(403);
    const readVisits = async (headers: typeof a) => {
      const response = await request.get(`${url}/visits`, { headers });
      expect(response.status()).toBe(200);
      return response.json();
    };
    expect(await readVisits(a)).toMatchObject({
      upcoming: [expect.objectContaining({ scheduledVisitId: visit, status: "AGENDADA" })],
      history: [],
    });
    expect(await readVisits(b)).toEqual({ upcoming: [], history: [] });
    const signIn = { action: "login" as const, email: scenario.participantEmail, password: scenario.password };
    if (androidEnabled) await runAndroid(testInfo, "rf17-rf18-antes", [
      signIn,
      { action: "check", name: "01-estudo-da-conta-a", visible: [scenario.studyTitle], absent: [scenario.emptyStudyTitle] },
      { action: "tap", target: "Minhas Visitas" },
      { action: "check", name: "02-visita-agendada", within: "upcoming-visits", visible: [scenario.visitName, "Agendada"] },
      { action: "logout" },
      { action: "check", name: "03-logout-a", visible: ["login-email"], absent: ["studies-list"] },
      { ...signIn, email: emailB },
      { action: "check", name: "04-estudo-da-conta-b", visible: [scenario.emptyStudyTitle], absent: [scenario.studyTitle] },
      { action: "logout" },
      signIn,
      { action: "check", name: "05-retorno-a-conta-a", visible: [scenario.studyTitle], absent: [scenario.emptyStudyTitle] },
    ]);
    await db.query("update scheduled_visits set status = 'REALIZADA', scheduled_at = now() - interval '1 day' where id = $1", [visit]);
    expect(await readVisits(a)).toMatchObject({
      upcoming: [],
      history: [expect.objectContaining({ scheduledVisitId: visit, status: "REALIZADA" })],
    });
    expect(await readVisits(b)).toEqual({ upcoming: [], history: [] });
    if (androidEnabled) await runAndroid(testInfo, "rf18-depois", [
      { action: "tap", target: "Minhas Visitas" },
      { action: "check", name: "01-sem-proxima-visita", visible: ["Nenhuma próxima visita agendada."], absent: ["upcoming-visits"] },
      { action: "check", name: "02-visita-no-historico", within: "visits-history", visible: [scenario.visitName, "Realizada"] },
      { action: "logout" },
      { ...signIn, email: scenario.coordinatorEmail },
      { action: "check", name: "03-perfil-profissional-negado",
        visible: ["Esta conta não pode acessar o portal do participante."], absent: ["studies-list"] },
    ]);
    console.log("RF17/RF18 API", JSON.stringify({ studyA: studyId, studyB: emptyStudyId, before: "AGENDADA", after: "REALIZADA" }));
  } finally {
    await db.query("delete from included_participants where id = $1", [inclusionB]);
    await db.query("delete from candidates where id = $1", [candidateB]);
    await db.query("delete from users where id = $1", [userB]);
  }
});
