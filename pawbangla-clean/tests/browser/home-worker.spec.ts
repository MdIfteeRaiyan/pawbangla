import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

test("isolated Worker and D1 show a genuine approved feed apart from examples", async ({ page }) => {
  // The record and feed are real isolated D1 data. Only the synthetic fixture's
  // media is supplied locally because CI has no Supabase storage credentials.
  await page.route("**/api/adoptions/approved-visual-fixture/image", route => route.fulfill({ path: "public/editorial/dhaka-ginger-cat-photo.jpg", contentType: "image/jpeg" }));
  const feedResponse = page.waitForResponse(response => response.url().endsWith("/api/adoptions") && response.status() === 200);
  await page.goto("/");
  const feed = await (await feedResponse).json();
  expect(feed.listings.some((item: { id: string }) => item.id === "approved-visual-fixture")).toBe(true);
  await expect(page.locator(".hp-animal").getByText("TEST QA Gallery Pet")).toBeVisible();
  await expect(page.locator(".hp-animal")).toHaveAttribute("href", "/adopt/approved-visual-fixture");
  await expect(page.locator(".hp-adoption .demo-gallery-item")).toHaveCount(3);
  await mkdir("test-results/visual", { recursive: true });
  await page.screenshot({ path: "test-results/visual/home-worker-approved-synthetic.png", fullPage: true });
});

test("isolated Worker directory data drives homepage division search", async ({ page }) => {
  const directoryResponse = page.waitForResponse(response => response.url().endsWith("/api/directory") && response.status() === 200);
  await page.goto("/");
  const directory = await (await directoryResponse).json();
  expect(directory.listings.length).toBeGreaterThan(0);
  await expect(page.locator(".hp-care-index-head")).toContainText(`${directory.listings.length} sourced listings`);
  await page.locator("#home-division").selectOption("Dhaka");
  await expect(page.locator(".hp-care-state")).toContainText("Dhaka");
  await expect(page.locator(".hp-care-submit")).toHaveAttribute("href", "/find-care?division=Dhaka");
  await page.locator(".hp-care-submit").click();
  await expect(page).toHaveURL(/\/find-care\?division=Dhaka$/);
  await expect(page.getByLabel("Division")).toHaveValue("Dhaka");
  await mkdir("test-results/visual", { recursive: true });
  await page.screenshot({ path: "test-results/visual/directory-worker-dhaka.png", fullPage: true });
});
