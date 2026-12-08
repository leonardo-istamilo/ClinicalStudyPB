import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { TestInfo } from "@playwright/test";
import { apiURL } from "./environment";
import { expect } from "./fixtures";

export const androidEnabled = process.env.QA_ANDROID === "1";

type AndroidStep =
  | { action: "login"; email: string; password: string }
  | { action: "logout" }
  | { action: "tap"; target: string; scroll?: boolean }
  | { action: "input"; target: string; value: string; scroll?: boolean }
  | { action: "check"; name: string; visible: string[]; absent?: string[]; scroll?: boolean; within?: string };

type AttendanceFixture = { email: string; password: string; study: string; visit: string; visitId: string };

export async function runAndroid(info: TestInfo, name: string, fixture: AttendanceFixture | AndroidStep[]) {
  const android = JSON.parse(readFileSync("../mobile/app.json", "utf8"));
  const output = info.outputPath(name);
  const fixturePath = join(output, "fixture.json");
  const mode = Array.isArray(fixture) ? "--portal-scenario" : "--real-attendance";
  const args = ["../mobile/scripts/qa-participant-android.py", mode, "--output", output, "--fixture", fixturePath,
    "--serial", process.env.QA_ANDROID_SERIAL ?? "emulator-5554"];
  if (process.env.QA_ADB) args.push("--adb", process.env.QA_ADB);
  mkdirSync(output, { recursive: true });
  const data = Array.isArray(fixture) ? { steps: fixture } : fixture;
  writeFileSync(fixturePath, JSON.stringify({
    ...data, backend: apiURL, appVersion: android.expo.version,
  }), { encoding: "utf8", mode: 0o600 });
  try {
    const native = spawnSync(process.env.QA_PYTHON ?? "python", args, {
      encoding: "utf8",
      env: { ...process.env, PYTHONIOENCODING: "utf-8" },
      timeout: 240_000,
    });
    if (native.error) throw native.error;
    console.log(native.stdout);
    const report = join(output, "android-results.json");
    if (existsSync(report)) await info.attach(name, { path: report, contentType: "application/json" });
    expect(native.status, native.stderr).toBe(0);
  } finally {
    unlinkSync(fixturePath);
  }
}
