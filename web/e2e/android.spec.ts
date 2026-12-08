import { randomUUID } from "node:crypto";
import { androidEnabled, runAndroid } from "./android-runner";
import { expect, test } from "./fixtures";

test.use({ taskId: "4202" });

test("#4202 — Android confirma presença e reabre a visita com persistência real", async ({ scenario }, testInfo) => {
  test.skip(!androidEnabled, "Exige Android com o app aberto e conectado à API QA");
  test.setTimeout(270_000);
  const visitId = randomUUID();
  await scenario.db.query(`insert into scheduled_visits (id, study_id, included_participant_id, planned_visit_id, scheduled_at, status)
    values ($1, $2, $3, $4, now() + interval '2 days', 'AGENDADA')`,
  [visitId, scenario.studyId, scenario.participantId, scenario.plannedVisitId]);

  await runAndroid(testInfo, "android-results", {
    email: scenario.participantEmail, password: scenario.password, study: scenario.studyTitle,
    visit: scenario.visitName, visitId,
  });
  const saved = await scenario.db.query("select confirmed_at from visit_confirmations where scheduled_visit_id = $1", [visitId]);
  expect(saved.rows).toEqual([{ confirmed_at: expect.any(Date) }]);
});
