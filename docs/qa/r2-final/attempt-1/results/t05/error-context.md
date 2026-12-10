# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: android.spec.ts >> #4202 — Android confirma presença e reabre a visita com persistência real
- Location: e2e\android.spec.ts:7:1

# Error details

```
Error: Traceback (most recent call last):
  File "C:\Users\Leona\Documents\GitHub\ClinicalStudyPB\mobile\scripts\qa-participant-android.py", line 254, in <module>
    main()
  File "C:\Users\Leona\Documents\GitHub\ClinicalStudyPB\mobile\scripts\qa-participant-android.py", line 201, in main
    real_attendance(fixture)
  File "C:\Users\Leona\Documents\GitHub\ClinicalStudyPB\mobile\scripts\qa-participant-android.py", line 180, in real_attendance
    record("05-confirmacao-reaberta", [confirmed], ["confirm-visit-" + fixture["visitId"]])
  File "C:\Users\Leona\Documents\GitHub\ClinicalStudyPB\mobile\scripts\qa-participant-android.py", line 86, in record
    root = wait_for(within or visible[0]) if not scroll else hierarchy()
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Users\Leona\Documents\GitHub\ClinicalStudyPB\mobile\scripts\qa-participant-android.py", line 60, in wait_for
    root = hierarchy()
           ^^^^^^^^^^^
  File "C:\Users\Leona\Documents\GitHub\ClinicalStudyPB\mobile\scripts\qa-participant-android.py", line 44, in hierarchy
    adb("shell", "uiautomator", "dump", "/sdcard/clinicalstudypb-qa.xml")
  File "C:\Users\Leona\Documents\GitHub\ClinicalStudyPB\mobile\scripts\qa-participant-android.py", line 39, in adb
    result = subprocess.run([args.adb, "-s", args.serial, *command],
             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\Users\Leona\AppData\Local\Programs\Python\Python311\Lib\subprocess.py", line 571, in run
    raise CalledProcessError(retcode, process.args,
subprocess.CalledProcessError: Command '['C:\\Users\\Leona\\AppData\\Local/Android/Sdk/platform-tools/adb.exe', '-s', '10.21.1.22:44203', 'shell', 'uiautomator', 'dump', '/sdcard/clinicalstudypb-qa.xml']' returned non-zero exit status 137.


expect(received).toBe(expected) // Object.is equality

Expected: 0
Received: 1
```

# Test source

```ts
  1  | import { spawnSync } from "node:child_process";
  2  | import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
  3  | import { join } from "node:path";
  4  | import type { TestInfo } from "@playwright/test";
  5  | import { apiURL } from "./environment";
  6  | import { expect } from "./fixtures";
  7  | 
  8  | export const androidEnabled = process.env.QA_ANDROID === "1";
  9  | 
  10 | type AndroidStep =
  11 |   | { action: "login"; email: string; password: string }
  12 |   | { action: "logout" }
  13 |   | { action: "tap"; target: string; scroll?: boolean }
  14 |   | { action: "input"; target: string; value: string; scroll?: boolean }
  15 |   | { action: "check"; name: string; visible: string[]; absent?: string[]; scroll?: boolean; within?: string };
  16 | 
  17 | type AttendanceFixture = { email: string; password: string; study: string; visit: string; visitId: string };
  18 | 
  19 | export async function runAndroid(info: TestInfo, name: string, fixture: AttendanceFixture | AndroidStep[]) {
  20 |   const android = JSON.parse(readFileSync("../mobile/app.json", "utf8"));
  21 |   const output = info.outputPath(name);
  22 |   const fixturePath = join(output, "fixture.json");
  23 |   const mode = Array.isArray(fixture) ? "--portal-scenario" : "--real-attendance";
  24 |   const args = ["../mobile/scripts/qa-participant-android.py", mode, "--output", output, "--fixture", fixturePath,
  25 |     "--serial", process.env.QA_ANDROID_SERIAL ?? "emulator-5554"];
  26 |   if (process.env.QA_ADB) args.push("--adb", process.env.QA_ADB);
  27 |   mkdirSync(output, { recursive: true });
  28 |   const data = Array.isArray(fixture) ? { steps: fixture } : fixture;
  29 |   writeFileSync(fixturePath, JSON.stringify({
  30 |     ...data, backend: apiURL, appVersion: android.expo.version,
  31 |   }), { encoding: "utf8", mode: 0o600 });
  32 |   try {
  33 |     const native = spawnSync(process.env.QA_PYTHON ?? "python", args, {
  34 |       encoding: "utf8",
  35 |       env: { ...process.env, PYTHONIOENCODING: "utf-8" },
  36 |       timeout: 240_000,
  37 |     });
  38 |     if (native.error) throw native.error;
  39 |     console.log(native.stdout);
  40 |     const report = join(output, "android-results.json");
  41 |     if (existsSync(report)) await info.attach(name, { path: report, contentType: "application/json" });
> 42 |     expect(native.status, native.stderr).toBe(0);
     |                                          ^ Error: Traceback (most recent call last):
  43 |   } finally {
  44 |     unlinkSync(fixturePath);
  45 |   }
  46 | }
  47 | 
```