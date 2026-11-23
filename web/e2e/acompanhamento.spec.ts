import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import { webURL } from "./environment";

async function login(page: Page, email: string, password: string) {
  await expect(page.getByLabel("E-mail", { exact: true })).toBeVisible();
  await page.getByLabel("E-mail", { exact: true }).fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(password);
  const response = page.waitForResponse((res) => res.url().endsWith("/api/auth/login") && res.request().method() === "POST");
  await page.getByRole("button", { name: "Entrar no sistema" }).click();
  expect((await response).status()).toBe(200);
}

const situations = [
  { status: "REALIZADA", label: "Realizada", action: "Registrar realização", confirm: "Confirmar realização" },
  { status: "AUSENTE", label: "Ausente", action: "Registrar ausência", confirm: "Confirmar ausência" },
  { status: "CANCELADA", label: "Cancelada", action: "Cancelar visita", confirm: "Cancelar visita" },
] as const;

for (const situation of situations) {
  test(`Task 3870: agendar, registrar ${situation.status} e consultar persistência`, async ({ page, browser, scenario }, testInfo) => {
    const path = `/studies/${scenario.studyId}/scheduling`;
    const apiPath = `/api/studies/${scenario.studyId}/scheduled-visits`;
    let scheduledVisitId: string;

    await test.step("Login real como coordenador e agendamento pelo formulário", async () => {
      await page.goto(path);
      await login(page, scenario.coordinatorEmail, scenario.password);
      await expect(page).toHaveURL(`${webURL}${path}`);
      await page.getByRole("link", { name: "+ Agendar visita", exact: true }).click();
      await page.getByLabel("Participante", { exact: false }).selectOption(scenario.participantId);
      await page.getByLabel("Visita", { exact: false }).selectOption(scenario.plannedVisitId);
      const date = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
      await page.getByLabel("Data", { exact: false }).fill(date);
      await page.getByLabel("Horário", { exact: false }).fill("10:30");
      const responsePromise = page.waitForResponse((res) => res.url().endsWith(apiPath) && res.request().method() === "POST");
      await page.getByRole("button", { name: "Agendar visita", exact: true }).click();
      const response = await responsePromise;
      expect(response.status()).toBe(201);
      const created = await response.json();
      scheduledVisitId = created.id;
      const scheduledAt = await page.evaluate((value) => new Date(`${value}T10:30:00`).toISOString(), date);
      expect(created).toMatchObject({ studyId: scenario.studyId, includedParticipantId: scenario.participantId,
        plannedVisitId: scenario.plannedVisitId, status: "AGENDADA" });
      expect(new Date(created.scheduledAt).getTime()).toBe(new Date(scheduledAt).getTime());
      expect(response.request().postDataJSON()).toEqual({ includedParticipantId: scenario.participantId,
        plannedVisitId: scenario.plannedVisitId, scheduledAt });
      await expect(page.getByRole("status")).toContainText("Visita agendada com sucesso.");
      const row = page.getByRole("row").filter({ hasText: scenario.participantName });
      await expect(row).toHaveCount(1);
      await expect(row).toContainText(scenario.visitName);
      await expect(row.getByRole("cell", { name: "Agendada", exact: true })).toBeVisible();
      const stored = await scenario.db.query("select status from scheduled_visits where id = $1", [scheduledVisitId]);
      expect(stored.rows).toEqual([{ status: "AGENDADA" }]);
    });

    await test.step("Registrar situação pelo diálogo e conferir auditoria no PostgreSQL", async () => {
      const row = page.getByRole("row").filter({ hasText: scenario.participantName });
      await row.getByRole("button", { name: `${situation.action}:`, exact: false }).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toContainText(scenario.participantName);
      const responsePromise = page.waitForResponse((res) => res.url().endsWith(`${apiPath}/${scheduledVisitId}/status`)
        && res.request().method() === "PATCH");
      await dialog.getByRole("button", { name: situation.confirm, exact: true }).click();
      const response = await responsePromise;
      expect(response.status()).toBe(200);
      expect((await response.json()).status).toBe(situation.status);
      await expect(dialog).not.toBeVisible();
      await expect(row.getByRole("cell", { name: situation.label, exact: true })).toBeVisible();
      await expect(row).toContainText("Situação final");
      const stored = await scenario.db.query(`select v.status, h.previous_status, h.new_status, h.changed_by_id,
        h.changed_at from scheduled_visits v join visit_status_history h on h.scheduled_visit_id = v.id
        where v.id = $1`, [scheduledVisitId]);
      expect(stored.rows).toHaveLength(1);
      expect(stored.rows[0]).toMatchObject({ status: situation.status, previous_status: "AGENDADA",
        new_status: situation.status, changed_by_id: scenario.coordinatorId });
      expect(stored.rows[0].changed_at).toBeInstanceOf(Date);
    });

    await test.step("Recarregar, autenticar novamente e confirmar situação persistida", async () => {
      // O contrato atual mantém o JWT em memória: reload exige novo login.
      await page.reload();
      await login(page, scenario.coordinatorEmail, scenario.password);
      await expect(page).toHaveURL(`${webURL}${path}`);
      const row = page.getByRole("row").filter({ hasText: scenario.participantName });
      await expect(row.getByRole("cell", { name: situation.label, exact: true })).toBeVisible();
      await expect(row).toContainText("Situação final");
      const screenshot = testInfo.outputPath(`situacao-${situation.status}.png`);
      await page.screenshot({ path: screenshot, fullPage: true });
      await testInfo.attach(`situacao-${situation.status}.png`, { path: screenshot, contentType: "image/png" });
    });

    await test.step("Pesquisador consulta a situação e o histórico sem ações de agendamento", async () => {
      const context = await browser.newContext({ baseURL: webURL, locale: "pt-BR", timezoneId: "America/Sao_Paulo" });
      try {
        const researcher = await context.newPage();
        await researcher.goto(path);
        await login(researcher, scenario.researcherEmail, scenario.password);
        await expect(researcher).toHaveURL(`${webURL}${path}`);
        const row = researcher.getByRole("row").filter({ hasText: scenario.participantName });
        await expect(row.getByRole("cell", { name: situation.label, exact: true })).toBeVisible();
        await expect(researcher.getByRole("link", { name: "+ Agendar visita" })).toHaveCount(0);
        await expect(row.getByRole("button")).toHaveCount(0);
        await row.getByRole("link", { name: scenario.participantName, exact: true }).click();
        await expect(researcher.getByRole("heading", { name: "Histórico de acompanhamento" })).toBeVisible();
        const entry = researcher.getByRole("article").filter({ hasText: scenario.visitName });
        await expect(entry.locator("header").getByText(situation.label)).toBeVisible();
        await expect(entry).toHaveCount(1);
      } finally {
        await context.close();
      }
    });
  });
}
