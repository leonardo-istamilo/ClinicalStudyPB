import { randomUUID } from "node:crypto";
import { apiURL } from "./environment";
import { expect, test } from "./fixtures";
import { login } from "./session";

test.use({ taskId: "4195", withEmptyStudy: true });

test("RF21 — painel real, estudo vazio, atualização e consistência com RF22", async ({ page, request, scenario }, info) => {
  await page.goto("/dashboard");
  const { token } = await login(page, scenario.coordinatorEmail, scenario.password);
  const headers = { Authorization: `Bearer ${token}` };
  const select = page.getByRole("combobox", { name: /Estudo/ });
  const occupancy = page.getByRole("region", { name: "Ocupação das vagas" });
  for (const id of [scenario.studyId, scenario.emptyStudyId, scenario.studyId]) {
    const response = page.waitForResponse(`${apiURL}/api/studies/${id}/indicators`);
    await select.selectOption(id);
    const data = await (await response).json();
    const report = await request.get(`${apiURL}/api/studies/${id}/reports/recruitment-follow-up`, { headers });
    expect(report.status()).toBe(200);
    const recruitment = (await report.json()).recruitment;
    expect(data.participants.totalIncluded).toBe(recruitment.included);
    expect(data.participants.active).toBe(recruitment.activeParticipants);
    expect(data.participants.withdrawn).toBe(recruitment.withdrawn);
    if (id === scenario.emptyStudyId) {
      await expect(page.getByText("Este estudo ainda não tem candidatos, participantes incluídos nem visitas.")).toBeVisible();
    } else {
      await expect(occupancy.getByText("1 de 5 vagas ocupadas")).toBeVisible();
      await expect(occupancy.getByText("Restam 4 vagas")).toBeVisible();
      await expect(occupancy.getByText("20%")).toBeVisible();
    }
  }
  const visit = randomUUID();
  await scenario.db.query(`insert into scheduled_visits(id, study_id, included_participant_id, planned_visit_id, scheduled_at, status)
    values($1,$2,$3,$4,now(),'REALIZADA')`, [visit, scenario.studyId, scenario.participantId, scenario.plannedVisitId]);
  const refreshed = page.waitForResponse(`${apiURL}/api/studies/${scenario.studyId}/indicators`);
  await page.getByRole("button", { name: "Atualizar dados" }).click();
  expect((await (await refreshed).json()).visits).toMatchObject({ completed: 1, total: 1 });
  await expect(page.getByRole("heading", { name: "Visitas por situação" })).toBeVisible();
  await info.attach("painel-api-real", { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });
  await page.goto(`/dashboard?studyId=${scenario.studyId}`);
  await login(page, scenario.outsiderEmail, scenario.password);
  await expect(page.getByText("Estudo não encontrado ou sem acesso.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Atualizar dados" })).toBeDisabled();
});

test("RF21/RF22 — seletores incluem estudos após a primeira página da API", async ({ page, scenario }) => {
  const ids = Array.from({ length: 101 }, () => randomUUID());
  try {
    await scenario.db.query(`insert into studies(id,title,objective,responsible_id,start_date,end_date,participant_limit,status,created_at)
      select id, 'Paginação QA ' || id, 'QA fictício', $2, current_date, current_date+30, 1, 'EXECUCAO', now()+interval '1 day'
      from unnest($1::uuid[]) as id`, [ids, (await scenario.db.query("select responsible_id from studies where id=$1", [scenario.studyId])).rows[0].responsible_id]);
    await scenario.db.query(`insert into study_team(study_id,user_id,granted_by_id)
      select id,$2,$3 from studies where id=any($1::uuid[])`, [ids, scenario.coordinatorId,
      (await scenario.db.query("select responsible_id from studies where id=$1", [scenario.studyId])).rows[0].responsible_id]);
    await page.goto("/dashboard");
    await login(page, scenario.coordinatorEmail, scenario.password);
    await expect(page.getByRole("heading", { name: "Acompanhamento dos estudos" })).toBeVisible();
    for (const route of ["/dashboard", "/reports"]) {
      await page.getByRole("link", { name: route === "/dashboard" ? "Painel" : "Relatórios", exact: true }).click();
      const select = page.getByRole("combobox", { name: /Estudo/ });
      await expect(select.locator("option")).toHaveCount(104);
      await select.selectOption(scenario.studyId);
      await expect(page.getByText(scenario.studyTitle, { exact: true }).last()).toBeVisible();
    }
  } finally {
    await scenario.db.query("delete from studies where id=any($1::uuid[])", [ids]);
  }
});
