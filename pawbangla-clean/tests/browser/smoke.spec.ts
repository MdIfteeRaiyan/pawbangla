import { expect, test } from "@playwright/test";

test("home and adoption render without synthetic pets", async ({ page }) => {
  await page.goto("/pawbangla.html?space=home");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.goto("/pawbangla.html?space=adopt");
  await expect(page.getByRole("heading", { name: /fresh start/i })).toBeVisible();
  await expect(page.locator(".demo-section")).toHaveCount(0);
});

test("language choice persists across static page navigation", async ({ page }) => {
  await page.goto("/pawbangla.html?space=home");
  await page.getByRole("button", { name: "Switch language" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await page.goto("/pawbangla.html?space=adopt");
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
});
