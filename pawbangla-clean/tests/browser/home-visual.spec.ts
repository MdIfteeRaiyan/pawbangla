import { expect, test } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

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
  await mkdir("test-results/visual", { recursive: true });
  await page.screenshot({ path: "test-results/visual/adoption-approved-and-examples.png", fullPage: true });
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
    { name: "large-mobile", width: 430, height: 932 },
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

test("community examples never masquerade as member posts or hide a feed error", async ({ page }) => {
  await page.route("**/api/community", route => route.fulfill({ json: { posts: [] } }));
  await page.goto("/community");
  await expect(page.getByText("No member photos have been approved yet.", { exact: false })).toBeVisible();
  await expect(page.locator(".community-examples-grid img")).toHaveCount(6);
  await expect(page.locator(".community-examples-heading")).toContainText("not member posts or pets offered for adoption");
  await expect(page.locator(".community-examples-grid button, .community-examples-grid a")).toHaveCount(0);
  await page.route("**/api/community", route => route.fulfill({ status: 503, json: { error: "Community photos are temporarily unavailable." } }));
  await page.reload();
  await expect(page.getByText("Community photos are temporarily unavailable.")).toBeVisible();
  await expect(page.locator(".community-examples-grid img")).toHaveCount(6);
  await page.route("**/api/community", route => route.fulfill({ json: { posts: [{ id: "synthetic-post", petName: "TEST QA Cat", caption: "Synthetic approved post", photoUrl: "/editorial/owner-cat-cushion.jpg" }] } }));
  await page.reload();
  await expect(page.getByText("TEST QA Cat")).toBeVisible();
  await expect(page.locator(".pet-grid")).toBeVisible();
  await expect(page.locator(".community-examples-grid img")).toHaveCount(6);
  expect(await page.evaluate(() => {
    const real = document.querySelector(".pet-grid");
    const examples = document.querySelector(".community-examples");
    return Boolean(real && examples && (real.compareDocumentPosition(examples) & Node.DOCUMENT_POSITION_FOLLOWING));
  })).toBe(true);
  await mkdir("test-results/visual", { recursive: true });
  await page.screenshot({ path: "test-results/visual/community-approved-and-examples.png", fullPage: true });
});

test("community editorial gallery fits English and Bengali layouts", async ({ page }) => {
  test.setTimeout(90_000);
  await page.route("**/api/community", route => route.fulfill({ json: { posts: [] } }));
  await mkdir("test-results/visual", { recursive: true });
  for (const language of ["en", "bn"] as const) {
    await page.addInitScript(value => localStorage.setItem("pawbangla-language", value), language);
    for (const width of [1440, 768, 430, 390, 360]) {
      await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
      await page.goto("/community");
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      await expect(page.locator(".community-examples-grid img")).toHaveCount(6);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: `test-results/visual/community-${width}-${language}.png`, fullPage: true });
    }
  }
});

test("record a reproducible built-page laboratory performance sample", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const sample = { lcpMs: 0, cls: 0 };
    (window as typeof window & { __pbVitals?: typeof sample }).__pbVitals = sample;
    new PerformanceObserver(list => { for (const entry of list.getEntries()) sample.lcpMs = entry.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver(list => { for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!entry.hadRecentInput) sample.cls += entry.value; }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const sample = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
    const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
    const scripts = resources.filter(resource => resource.initiatorType === "script");
    return { ...(window as typeof window & { __pbVitals?: { lcpMs: number; cls: number } }).__pbVitals, responseEndMs: nav.responseEnd, domContentLoadedMs: nav.domContentLoadedEventEnd, javascriptTransferBytes: scripts.reduce((sum, resource) => sum + resource.transferSize, 0), javascriptResources: scripts.length, viewport: "390x844" };
  });
  expect(sample.responseEndMs).toBeGreaterThan(0);
  await mkdir("test-results/visual", { recursive: true });
  await writeFile("test-results/visual/performance-lab.json", JSON.stringify({ ...sample, environment: process.env.CI ? "Chromium laboratory; isolated local Worker" : "Chromium laboratory; local Next development preview" }, null, 2));
});
