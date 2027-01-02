import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const pet = { id: "approved-visual-fixture", petName: "TEST QA Momo", species: "Cat", age: "2 years", area: "Chattogram", details: "Friendly cat looking for a quiet home.", photoUrl: "/editorial/dhaka-ginger-cat-photo.jpg", approvedAt: 100, createdAt: 90 };
const care = { id: "visual-vet", name: "TEST QA Animal Care", description: "Synthetic fixture for browser verification.", serviceType: "Veterinary clinic", category: "Clinic", division: "Chattogram", coverage: "Agrabad", address: "Agrabad, Chattogram", phone: "01312345678", phoneDisplay: "01312345678", mapsUrl: "https://maps.google.com/?q=Agrabad", sourceUrl: "https://example.org", sourceLabel: "Synthetic", verificationStatus: "Provider source" };

test.beforeEach(async ({ page }) => {
  await page.route("**/api/me", route => route.fulfill({ json: { authenticated: false, email: null, deletionStatus: null } }));
  await page.route("**/api/auth/config", route => route.fulfill({ json: { configured: false, config: null } }));
  await page.route("**/api/adoptions", route => route.fulfill({ json: { listings: [pet], identityChecked: false } }));
  await page.route("**/api/adoptions/approved-visual-fixture", route => route.fulfill({ json: { listing: pet } }));
  await page.route("**/api/directory", route => route.fulfill({ json: { listings: [care], sourceReviewedDate: "2026-10-18" } }));
  await page.route("**/api/cat-alerts", route => route.fulfill({ json: { alerts: [] } }));
  await page.route("**/api/community", route => route.fulfill({ json: { posts: [] } }));
  await page.route("**/api/account", route => route.fulfill({ status: 401, json: { error: "Sign in to continue." } }));
});

test("approved pet and examples stay separate across detail navigation", async ({ page }) => {
  await page.goto("/adopt");
  await expect(page.locator(".adoption-page .pet-card")).toHaveCount(1);
  await expect(page.locator("#demonstration-gallery .demo-gallery-item")).toHaveCount(6);
  await expect(page.getByRole("link", { name: "View profile" })).toHaveAttribute("href", "/adopt/approved-visual-fixture");
  await page.getByRole("link", { name: "View profile" }).click();
  await expect(page).toHaveURL(/\/adopt\/approved-visual-fixture$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "TEST QA Momo" })).toBeVisible();
  await expect(page.getByText("Contact details are available only")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".adoption-page .pet-card")).toHaveCount(1);
});

test("public routes, signed-out gate, legal language and safe return", async ({ page }) => {
  await page.goto("/find-care?division=Chattogram");
  await expect(page.getByLabel("Division")).toHaveValue("Chattogram");
  await expect(page.getByRole("link", { name: /Call 01312345678/ })).toHaveAttribute("href", "tel:+8801312345678");
  await page.goto("/report-cat");
  await expect(page.locator("form.native-form")).toHaveCount(0);
  await page.getByRole("link", { name: "Sign in" }).last().click();
  await expect(page).toHaveURL(/\/login\?return_to=%2Freport-cat/);
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeDisabled();
  await page.goto("/privacy");
  await page.getByRole("button", { name: "Switch to Bengali" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("আপনার তথ্য");
  await page.goto("/terms");
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
});

test("Bengali service error keeps a retry and distinct examples", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("pawbangla-language", "bn"));
  await page.route("**/api/adoptions", route => route.fulfill({ status: 503, json: { error: "Adoption listings are temporarily unavailable." } }));
  await page.goto("/adopt");
  await expect(page.getByText("পোষ্যের তালিকা এখন পাওয়া যাচ্ছে না।", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: "আবার চেষ্টা করুন" })).toBeVisible();
  await expect(page.locator(".adoption-page .pet-card")).toHaveCount(0);
  await expect(page.locator("#demonstration-gallery .demo-gallery-item")).toHaveCount(6);
});

test("eligible rehoming form preserves fields through a recoverable submit error", async ({ page }) => {
  await page.route("**/api/account", route => route.fulfill({ json: { exists: true, email: "test@example.invalid", canPostAdoption: true, account: { displayName: "TEST QA", division: "Chattogram", createdAt: 1 } } }));
  await page.route("**/api/identity-check", route => route.fulfill({ json: { status: "verified" } }));
  let attempts = 0;
  await page.route("**/api/adoptions", route => {
    if (route.request().method() !== "POST") return route.continue();
    attempts += 1;
    return route.fulfill(attempts === 1 ? { status: 503, json: { error: "Temporary upload error." } } : { json: { id: "synthetic-submission" } });
  });
  await page.goto("/rehome");
  await expect(page.locator("form.native-form")).toBeVisible();
  await page.locator('input[name="caretakerName"]').fill("TEST QA caretaker");
  await page.locator('input[name="petName"]').fill("TEST QA pet");
  await page.locator('select[name="species"]').selectOption("Cat");
  await page.locator('input[name="area"]').fill("Chattogram");
  await page.locator('textarea[name="details"]').fill("Synthetic care details for browser testing.");
  await page.locator('input[name="whatsapp"]').fill("01312345678");
  await page.locator('input[name="photo"]').setInputFiles("public/editorial/dhaka-ginger-cat-photo.jpg");
  await page.locator('input[name="caretakerConsent"]').check();
  await page.locator('input[name="noSaleConsent"]').check();
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByText("Temporary upload error.")).toBeVisible();
  await expect(page.locator('input[name="petName"]')).toHaveValue("TEST QA pet");
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByRole("link", { name: "View my submissions" })).toHaveAttribute("href", "/my-posts");
  expect(attempts).toBe(2);
});

test("account deletion remains behind recent sign-in", async ({ page }) => {
  await page.route("**/api/me", route => route.fulfill({ json: { authenticated: true, email: "test@example.invalid", recentAuthentication: false, deletionStatus: null } }));
  await page.goto("/account-controls");
  await expect(page.getByRole("link", { name: "Sign in again" })).toHaveAttribute("href", "/login?reauth=1&return_to=%2Faccount-controls");
  await expect(page.getByRole("button", { name: "Delete my PawBangla data" })).toHaveCount(0);
});

test("inner pages fit five widths in English and Bengali", async ({ page }) => {
  test.setTimeout(420_000);
  await mkdir("test-results/visual", { recursive: true });
  const sizes = [
    { name: "desktop", width: 1440, height: 900 },
    { name: "laptop", width: 1280, height: 800 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "large-mobile", width: 430, height: 932 },
    { name: "mobile", width: 390, height: 844 },
    { name: "narrow", width: 360, height: 780 },
  ];
  const routes = ["adopt", "adopt/approved-visual-fixture", "rehome", "find-care", "help", "report-cat", "community", "share-photo", "care", "about", "verify-adopter", "login", "account-setup", "account-controls", "my-posts", "privacy", "terms"];
  for (const language of ["en", "bn"] as const) {
    await page.addInitScript(value => localStorage.setItem("pawbangla-language", value), language);
    for (const size of sizes) {
      await page.setViewportSize({ width: size.width, height: size.height });
      for (const route of routes) {
        const response = await page.goto(`/${route}`);
        expect(response?.status(), `${route} ${size.name} ${language} HTTP status`).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("lang", language);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} ${size.name} ${language} overflows`).toBe(true);
        if (["adopt", "find-care", "help", "care", "login", "privacy"].includes(route) || ["desktop", "mobile"].includes(size.name)) await page.screenshot({ path: `test-results/visual/phase07-${route.replaceAll("/", "-")}-${size.name}-${language}.png`, fullPage: true });
      }
    }
  }
});

test("legacy reviewer queue remains functional and scan friendly", async ({ page }) => {
  await mkdir("test-results/visual", { recursive: true });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 850 });
    const response = await page.goto("/review.html");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { name: "PawBangla · Content review" })).toBeVisible();
    await page.getByRole("button", { name: "Pet SOS" }).click();
    await expect(page.getByRole("button", { name: "Pet SOS" })).toHaveClass(/active/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `test-results/visual/phase07-review-${width}.png`, fullPage: true });
  }
});
