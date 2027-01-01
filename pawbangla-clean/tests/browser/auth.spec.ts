import { expect, test } from "@playwright/test";

const appModule = "export const initializeApp = config => config;";
const authModule = `
const user = { emailVerified: true, email: 'member@example.invalid', getIdToken: async () => 'synthetic-test-token' };
export const getAuth = () => ({ currentUser: null, authStateReady: async () => {} });
export class GoogleAuthProvider {}
export const signInWithPopup = async () => ({ user });
export const signInWithRedirect = async () => {};
export const getRedirectResult = async () => null;
export const signInWithEmailAndPassword = async () => ({ user });
export const createUserWithEmailAndPassword = async () => ({ user });
export const sendEmailVerification = async () => {};
export const sendPasswordResetEmail = async () => {};
export const signOut = async () => {};
export const reload = async () => {};
`;

test.beforeEach(async ({ page }) => {
  await page.route("https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js", route => route.fulfill({ contentType: "text/javascript", headers: { "access-control-allow-origin": "*" }, body: appModule }));
  await page.route("https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js", route => route.fulfill({ contentType: "text/javascript", headers: { "access-control-allow-origin": "*" }, body: authModule }));
});

test("unavailable Firebase config fails closed with ordinary user copy", async ({ page }) => {
  await page.route("**/api/auth/config", route => route.fulfill({ json: { configured: false, config: null } }));
  await page.goto("/login.html");
  await expect(page.getByText("Sign-in is temporarily unavailable. Please try again later.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeDisabled();
  await expect(page.getByLabel("Email address")).toBeDisabled();
  await expect(page.getByLabel("Password")).toBeDisabled();
  await expect(page.locator("body")).not.toContainText("Firebase is not configured");
  await page.screenshot({ path: "test-results/phase02-login-desktop.png", fullPage: true });
});

test("successful mocked sign-in uses a safe internal return path", async ({ page }) => {
  await page.route("**/api/auth/config", route => route.fulfill({ json: { configured: true, config: { apiKey: "fake", authDomain: "example.invalid", projectId: "synthetic-test-project", appId: "fake" } } }));
  await page.route("**/api/auth/session", route => route.fulfill({ json: { user: { email: "member@example.invalid" } } }));
  await page.goto("/login.html?return_to=%2F%2Fevil.invalid");
  await page.getByLabel("Email address").fill("member@example.invalid");
  await page.getByLabel("Password").fill("synthetic-test-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL("**/account-setup.html");
  expect(new URL(page.url()).pathname).toBe("/account-setup.html");
});

test("signed-out and stale account sessions keep deletion disabled on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/me", route => route.fulfill({ json: { authenticated: false, recentAuthentication: false } }));
  await page.goto("/account.html");
  await expect(page.getByRole("checkbox")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Delete my PawBangla data" })).toBeDisabled();
  await page.screenshot({ path: "test-results/phase02-account-mobile.png", fullPage: true });
  await page.unroute("**/api/me");
  await page.route("**/api/me", route => route.fulfill({ json: { authenticated: true, email: "member@example.invalid", recentAuthentication: false } }));
  await page.reload();
  await expect(page.getByRole("link", { name: "Sign in again to confirm" })).toBeVisible();
  await expect(page.getByRole("checkbox")).toBeDisabled();
});

test("signed-out visitors are gated before community form entry", async ({ page }) => {
  await page.route("**/api/me", route => route.fulfill({ json: { authenticated: false } }));
  await page.goto("/pawbangla.html?space=share-photo");
  await expect(page.getByRole("link", { name: "Sign in to continue" })).toBeVisible();
  await expect(page.locator("#communityForm")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Sign in to continue" })).toHaveAttribute("href", "/login.html?return_to=%2Fshare-photo");
});

test("account sign-out clears the Worker session before leaving", async ({ page }) => {
  let cleared = 0;
  await page.route("**/api/auth/config", route => route.fulfill({ json: { configured: true, config: { apiKey: "fake", authDomain: "example.invalid", projectId: "synthetic-test-project", appId: "fake" } } }));
  await page.route("**/api/account", route => route.fulfill({ json: { exists: false, email: "member@example.invalid" } }));
  await page.route("**/api/auth/session", route => { if (route.request().method() === "DELETE") cleared++; return route.fulfill({ status: 204 }); });
  await page.goto("/account-setup.html");
  await expect(page.getByText("Signed in as member@example.invalid")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL("**/");
  expect(cleared).toBe(1);
});
