import { defineConfig, devices } from "@playwright/test";
import { apiURL, database, webURL } from "./e2e/environment";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  outputDir: "test-results",
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    ["junit", { outputFile: "test-results/e2e-junit.xml" }],
  ],
  use: {
    baseURL: webURL,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    ...(process.env.E2E_CHROMIUM_CHANNEL ? { channel: process.env.E2E_CHROMIUM_CHANNEL } : {}),
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "java -jar ../backend/target/clinicalstudypb-0.0.1-SNAPSHOT.jar",
      url: `${apiURL}/v3/api-docs`,
      timeout: 120_000,
      reuseExistingServer: false,
      env: {
        SERVER_ADDRESS: "127.0.0.1",
        SERVER_PORT: "18080",
        DB_URL: `jdbc:postgresql://${database.host}:${database.port}/${database.database}`,
        DB_USER: database.user,
        DB_PASSWORD: database.password,
        SEED_ENABLED: "false",
        JWT_SECRET: "chave-exclusivamente-ficticia-para-e2e-task-3870",
        CORS_ORIGINS: webURL,
      },
    },
    {
      command: "node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 --strictPort --configLoader runner",
      url: `${webURL}/login`,
      timeout: 30_000,
      reuseExistingServer: false,
    },
  ],
});
