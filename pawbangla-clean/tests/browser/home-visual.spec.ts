import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

test("homepage actions reach real routes and directory division filter", async ({ page }) => {
  await page.route("**/api/directory", route => route.fulfill({ json: { listings: [{ id: "synthetic-directory", division: "Chattogram", name: "TEST QA Care" }] } }));
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("A place to");
  await page.getByRole("link", { name: /Meet the pets/ }).click();
  await expect(page).toHaveURL(/\/adopt$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: /View Pet SOS/ }).click();
  await expect(page).toHaveURL(/\/help$/);
  await page.goto("/");
  await expect(page.getByText(/sourced listings/).first()).toBeVisible();
  await page.locator(".hp-care-submit").click();
  await expect(page).toHaveURL(/\/find-care\?division=Chattogram$/);
  await expect(page.getByLabel("Division")).toHaveValue("Chattogram");
});

test("demonstration gallery stays separate from genuine empty and error results", async ({ page }) => {
  await page.route("**/api/adoptions", route => route.fulfill({ json: { listings: [], identityChecked: false } }));
  await page.goto("/");
  await expect(page.getByText("No approved pets are listed yet.", { exact: false })).toBeVisible();
  await expect(page.locator(".hp-adoption .demo-gallery-item")).toHaveCount(3);
  await expect(page.locator(".hp-adoption .demo-gallery-disclosure")).toContainText("not listed for adoption");
  await page.route("**/api/adoptions", route => route.fulfill({ status: 503, json: { error: "Adoption listings are temporarily unavailable." } }));
  await page.reload();
  await expect(page.getByText("Adoption listings are temporarily unavailable.")).toBeVisible();
  await expect(page.locator(".hp-adoption .demo-gallery-item")).toHaveCount(3);
});

test("approved pets appear above the separate demonstration gallery", async ({ page }) => {
  await page.route("**/api/adoptions", route => route.fulfill({ json: { identityChecked: false, listings: [{ id: "synthetic-test-pet", petName: "TEST QA Pet", species: "Cat", area: "Chattogram", photoUrl: "/editorial/street-cat-photo.jpg", approvedAt: 1 }] } }));
  await page.goto("/");
  await expect(page.getByText("TEST QA Pet")).toBeVisible();
  await expect(page.locator(".hp-adoption .demo-gallery-item")).toHaveCount(3);
  await expect(page.getByRole("link", { name: /TEST QA Pet/ })).toHaveAttribute("href", "/adopt/synthetic-test-pet");
});

test("adoption gallery contains six labelled example profiles even when the feed fails", async ({ page }) => {
  await page.route("**/api/adoptions", route => route.fulfill({ status: 503, json: { error: "Adoption listings are temporarily unavailable." } }));
  await page.goto("/adopt");
  await expect(page.getByText("Adoption listings are temporarily unavailable.")).toBeVisible();
  await expect(page.locator("#demonstration-gallery .demo-gallery-item")).toHaveCount(6);
  await expect(page.locator("#demonstration-gallery .demo-gallery-tag")).toHaveCount(6);
  await expect(page.locator("#demonstration-gallery .demo-gallery-disclosure")).toContainText("not listed for adoption");
});

test("homepage visual states fit desktop and mobile in both languages", async ({ page }) => {
  test.setTimeout(120_000);
  await page.route("**/api/adoptions/approved-visual-fixture/image", route => route.fulfill({ path: "public/editorial/dhaka-ginger-cat-photo.jpg", contentType: "image/jpeg" }));
  await mkdir("test-results/visual", { recursive: true });
  const sizes = [
    { name: "desktop", width: 1440, height: 900 },
    { name: "laptop", width: 1280, height: 800 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "mobile", width: 390, height: 844 },
    { name: "narrow", width: 360, height: 780 },
  ];
  for (const language of ["en", "bn"] as const) {
    await page.addInitScript(value => localStorage.setItem("pawbangla-language", value), language);
    for (const size of sizes) {
      await page.setViewportSize({ width: size.width, height: size.height });
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      await expect(page.locator(".hp-care-index-head")).toBeVisible();
      await page.locator(".hp-community-main").scrollIntoViewIfNeeded();
      await expect(page.locator(".hp-community-main")).toBeVisible();
      await expect(page.locator(".hp-community-second")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: `test-results/visual/home-${size.name}-${language}.png`, fullPage: true });
    }
  }
});

test("reduced motion preserves actions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Find local care/ })).toBeVisible();
  await page.getByRole("link", { name: /Find local care/ }).click();
  await expect(page).toHaveURL(/\/find-care$/);
});

test("owner photographs load beside sourced real photography and mobile examples remain discoverable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/adoptions", route => route.fulfill({ json: { listings: [], identityChecked: false } }));
  await page.goto("/");
  for (const path of ["owner-cat-sunlit-hero.jpg", "owner-cat-jersey.jpg", "owner-cat-pair.jpg"]) {
    const photo = page.locator(`img[src="/editorial/${path}"]`);
    await expect(photo).toHaveCount(1);
    await expect.poll(() => photo.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.locator(".hp-hero-side-photo a")).toHaveAttribute("href", /unsplash\.com/);
  await expect(page.getByText("Swipe sideways to see more examples")).toBeVisible();
  const gallery = page.locator(".hp-adoption .demo-gallery-grid");
  await gallery.focus();
  await gallery.press("ArrowRight");
  await expect.poll(() => gallery.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  await page.goto("/about");
  await expect(page.locator(".about-photo-pair img")).toHaveCount(2);
});
