import { expect, test } from "@playwright/test";

test("home and adoption render without synthetic pets", async ({ page }) => {
  await page.goto("/");
  await expect(page.frameLocator("iframe").getByRole("heading", { level: 1 })).toBeVisible();
  await page.goto("/adopt");
  const frame = page.frameLocator("iframe");
  await expect(frame.getByRole("heading", { name: /fresh start/i })).toBeVisible();
  await expect(frame.locator(".demo-section")).toHaveCount(0);
});

test("unsigned preview headers never authenticate", async ({ request }) => {
  const response = await request.get("/api/me", {
    headers: {
      "oai-authenticated-user-id": "synthetic-user",
      "oai-authenticated-user-email": "reviewer@example.invalid",
    },
  });
  expect(response.ok()).toBeTruthy();
  expect(await response.json()).toEqual({ authenticated: false });
});
