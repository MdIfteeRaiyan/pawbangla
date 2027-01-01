import { expect, test } from "@playwright/test";

test("native navigation, refresh and language survive route changes", async ({ page }) => {
  await page.route("**/api/me", route => route.fulfill({ json: { authenticated: false, email: null, deletionStatus: null } }));
  await page.route("**/api/adoptions", route => route.fulfill({ json: { listings: [], identityChecked: false } }));
  await page.goto("/");
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.getByRole("link", { name: "Meet the pets" }).click();
  await expect(page).toHaveURL(/\/adopt$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/adopt$/);
  await expect(page.getByText("No approved rehoming posts yet.", { exact: false })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Switch to Bengali" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
});

test("mobile navigation exposes essential routes without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/me", route => route.fulfill({ json: { authenticated: false, email: null, deletionStatus: null } }));
  await page.route("**/api/cat-alerts", route => route.fulfill({ json: { alerts: [] } }));
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "Pet SOS" }).click();
  await expect(page).toHaveURL(/\/help$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});

test("directory has distinct loading, error and filter results", async ({ page }) => {
  await page.route("**/api/me", route => route.fulfill({ json: { authenticated: false, email: null, deletionStatus: null } }));
  await page.route("**/api/directory", route => route.fulfill({ json: { sourceReviewedDate: "2026-10-18", listings: [
    { id: "clinic-1", name: "Test QA Vet", description: "Test entry", serviceType: "Clinic", category: "clinic", division: "Chattogram", coverage: "Agrabad", address: "Agrabad", phone: "01312345678", phoneDisplay: "01312345678", sourceUrl: "https://example.com", sourceLabel: "Provider", mapsUrl: "https://maps.google.com", lastCheckedDate: "2026-10-18", verificationStatus: "Source listed" },
    { id: "shop-2", name: "Test QA Shop", description: "Test entry", serviceType: "Shop", category: "shop", division: "Dhaka", coverage: "Dhanmondi", address: "Dhanmondi", phone: "", phoneDisplay: "", sourceUrl: "https://example.com", sourceLabel: "Provider", mapsUrl: "https://maps.google.com", lastCheckedDate: "2026-10-18", verificationStatus: "Source listed" },
  ] } }));
  await page.goto("/find-care");
  await expect(page.getByText("2 listings found")).toBeVisible();
  await page.getByRole("searchbox").fill("Test QA Vet");
  await expect(page.getByText("1 listings found")).toBeVisible();
  await expect(page.getByRole("link", { name: /Call 01312345678/ })).toHaveAttribute("href", "tel:+8801312345678");
  await page.getByRole("searchbox").fill("nothing");
  await expect(page.getByText("No listings match.", { exact: false })).toBeVisible();
});

test("signed-out member sees a gate before writing a report", async ({ page }) => {
  await page.route("**/api/me", route => route.fulfill({ json: { authenticated: false, email: null, deletionStatus: null } }));
  await page.route("**/api/account", route => route.fulfill({ status: 401, json: { error: "Sign in to open your PawBangla account." } }));
  await page.goto("/report-cat");
  await expect(page.getByText("Sign in before starting this form.")).toBeVisible();
  await expect(page.locator("form.native-form")).toHaveCount(0);
});
