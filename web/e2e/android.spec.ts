import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { apiURL } from "./environment";
import { expect, test } from "./fixtures";

test.use({ taskId: "4202" });

test("#4202 — Android confirma presença e reabre a visita com persistência real", async ({ scenario }, testInfo) => {
  test.skip(process.env.QA_ANDROID !== "1", "Exige Android com o app aberto e conectado à API QA");
  test.setTimeout(240_000);
  const visitId = randomUUID();
  await scenario.db.query(`insert into scheduled_visits (id, study_id, included_participant_id, planned_visit_id, scheduled_at, status)
    values ($1, $2, $3, $4, now() + interval '2 days', 'AGENDADA')`,
  [visitId, scenario.studyId, scenario.participantId, scenario.plannedVisitId]);

  const android = JSON.parse(readFileSync("../mobile/app.json", "utf8"));
  const output = testInfo.outputPath("android");
  const fixture = join(output, "fixture.json");
  const args = ["../mobile/scripts/qa-participant-android.py", "--real-attendance", "--output", output,
    "--fixture", fixture,
    "--serial", process.env.QA_ANDROID_SERIAL ?? "emulator-5554"];
  if (process.env.QA_ADB) args.push("--adb", process.env.QA_ADB);
  mkdirSync(output, { recursive: true });
  writeFileSync(fixture, JSON.stringify({
    email: scenario.participantEmail, password: scenario.password, study: scenario.studyTitle,
    visit: scenario.visitName, visitId, backend: apiURL, appVersion: android.expo.version,
  }), { encoding: "utf8", mode: 0o600 });
  try {
    const native = spawnSync(process.env.QA_PYTHON ?? "python", args, {
      encoding: "utf8",
      env: { ...process.env, PYTHONIOENCODING: "utf-8" },
      timeout: 180_000,
    });
    if (native.error) throw native.error;
    console.log(native.stdout);
    const report = join(output, "android-results.json");
    if (existsSync(report)) await testInfo.attach("android-results", { path: report, contentType: "application/json" });
    expect(native.status, native.stderr).toBe(0);
  } finally {
    unlinkSync(fixture);
  }
  const saved = await scenario.db.query("select confirmed_at from visit_confirmations where scheduled_visit_id = $1", [visitId]);
  expect(saved.rows).toEqual([{ confirmed_at: expect.any(Date) }]);
});
