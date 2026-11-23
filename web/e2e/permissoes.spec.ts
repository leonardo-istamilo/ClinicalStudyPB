import { randomUUID } from "node:crypto";
import { test, expect } from "./fixtures";
import { apiURL, webURL } from "./environment";
import { login } from "./session";

test.use({ taskId: "3871" });

test("Task 3871: negar acesso externo, conceder e revogar vínculo pela equipe", async ({ page, browser, request, scenario }, testInfo) => {
  const studyPath = `/studies/${scenario.studyId}`;
  const historyPath = `/api/studies/${scenario.studyId}/included-participants/${scenario.participantId}/history`;
  // Coordenador sem vínculo reproduz o caso originalmente reprovado.
  await scenario.db.query("delete from study_team where study_id = $1", [scenario.studyId]);
  const coordinatorContext = await browser.newContext({ baseURL: webURL });
  const outsiderContext = await browser.newContext({ baseURL: webURL });
  try {
    const coordinator = await coordinatorContext.newPage();
    const outsider = await outsiderContext.newPage();
    let coordinatorToken: string;
    await test.step("Coordenador e pesquisador externos não listam nem consultam o estudo", async () => {
      for (const [actor, email] of [[coordinator, scenario.coordinatorEmail], [outsider, scenario.outsiderEmail]] as const) {
        await actor.goto("/studies");
        const token = (await login(actor, email, scenario.password)).token;
        if (actor === coordinator) coordinatorToken = token;
        const list = await request.get(`${apiURL}/api/studies`, { headers: { Authorization: `Bearer ${token}` } });
        expect(list.status()).toBe(200);
        expect((await list.json()).totalElements).toBe(0);
        const response = await request.get(`${apiURL}${historyPath}`, { headers: { Authorization: `Bearer ${token}` } });
        expect(response.status()).toBe(403);
        const body = await response.json();
        expect(body.visits).toBeUndefined();
        expect(body.results).toBeUndefined();
        await actor.goto(`${studyPath}/participants/${scenario.participantId}/history`);
        await login(actor, email, scenario.password);
        await expect(actor).toHaveURL(`${webURL}/403`);
        await expect(actor.getByRole("article")).toHaveCount(0);
      }
    });

    await test.step("Responsável concede vínculo pela interface", async () => {
      await page.goto(`${studyPath}/team`);
      await login(page, scenario.researcherEmail, scenario.password);
      await expect(page.getByRole("heading", { name: "Equipe do estudo" })).toBeVisible();
      await page.getByLabel("E-mail do profissional").fill(scenario.coordinatorEmail);
      await page.getByRole("button", { name: "Vincular profissional", exact: true }).click();
      await expect(page.getByRole("status")).toContainText("Profissional vinculado ao estudo.");
      await expect(page.getByRole("list", { name: "Profissionais vinculados" }).getByText(scenario.coordinatorEmail, { exact: true })).toBeVisible();
      const screenshot = testInfo.outputPath("vinculo-concedido.png");
      await page.screenshot({ path: screenshot, fullPage: true });
      await testInfo.attach("vinculo-concedido", { path: screenshot, contentType: "image/png" });
      expect((await request.get(`${apiURL}${historyPath}`, { headers: { Authorization: `Bearer ${coordinatorToken}` } })).status()).toBe(200);
      await coordinator.goto(`${studyPath}/participants`);
      await login(coordinator, scenario.coordinatorEmail, scenario.password);
      await expect(coordinator.getByRole("row").filter({ hasText: scenario.participantName })).toBeVisible();
      // O papel de coordenador continua sem permissão de gestão de equipe.
      await coordinator.goto(`${studyPath}/team`);
      await login(coordinator, scenario.coordinatorEmail, scenario.password);
      await expect(coordinator).toHaveURL(`${webURL}/403`);
    });

    await test.step("Revogação retira acesso inclusive do JWT já emitido", async () => {
      await page.getByRole("button", { name: `Remover vínculo de ${scenario.coordinatorEmail}`, exact: true }).click();
      await expect(page.getByRole("status")).toContainText("Vínculo removido");
      expect((await request.get(`${apiURL}${historyPath}`, { headers: { Authorization: `Bearer ${coordinatorToken}` } })).status()).toBe(403);
      await coordinator.goto(`${studyPath}/participants`);
      await login(coordinator, scenario.coordinatorEmail, scenario.password);
      await expect(coordinator).toHaveURL(`${webURL}/403`);
      const screenshot = testInfo.outputPath("acesso-revogado.png");
      await coordinator.screenshot({ path: screenshot, fullPage: true });
      await testInfo.attach("acesso-revogado", { path: screenshot, contentType: "image/png" });
      expect((await scenario.db.query("select count(*)::int as count from study_team where study_id = $1", [scenario.studyId])).rows[0].count).toBe(0);
    });
  } finally {
    await coordinatorContext.close();
    await outsiderContext.close();
  }
});

const protectedPaths = ["/scheduling", "/scheduling/new", "/results", "/results/new", "/participants", "/team"];
for (const role of ["ADMIN", "PARTICIPANTE"] as const) {
  test(`Task 3871: rotas profissionais bloqueiam ${role} conforme a matriz de permissões`, async ({ page, scenario }) => {
    const personId = randomUUID();
    const personEmail = `e2e-3871-pessoa-${personId}@example.test`;
    try {
      if (role === "PARTICIPANTE") {
        await scenario.db.query(`insert into users(id, name, email, password_hash, role)
          select $1, 'Participante fictício QA 3871', $2, password_hash, 'PARTICIPANTE'
          from users where id = $3`, [personId, personEmail, scenario.coordinatorId]);
      }
      const email = role === "ADMIN" ? scenario.adminEmail : personEmail;
      for (const path of protectedPaths.filter((value) => role === "PARTICIPANTE" || value !== "/team")) {
        await page.goto(`/studies/${scenario.studyId}${path}`);
        await login(page, email, scenario.password);
        await expect(page).toHaveURL(`${webURL}/403`);
      }
      if (role === "ADMIN") {
        await page.goto(`/studies/${scenario.studyId}/team`);
        await login(page, email, scenario.password);
        await expect(page.getByRole("heading", { name: "Equipe do estudo" })).toBeVisible();
      }
    } finally {
      if (role === "PARTICIPANTE") await scenario.db.query("delete from users where id = $1", [personId]);
    }
  });
}
