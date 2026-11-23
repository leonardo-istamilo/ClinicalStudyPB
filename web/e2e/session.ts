import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

export async function login(page: Page, email: string, password: string): Promise<{ token: string }> {
  await expect(page.getByLabel("E-mail", { exact: true })).toBeVisible();
  await page.getByLabel("E-mail", { exact: true }).fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(password);
  const response = page.waitForResponse((res) => res.url().endsWith("/api/auth/login") && res.request().method() === "POST");
  await page.getByRole("button", { name: "Entrar no sistema" }).click();
  const authenticated = await response;
  expect(authenticated.status()).toBe(200);
  return authenticated.json();
}
