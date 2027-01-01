import { defineConfig } from "@playwright/test";

const port = 5173;
export default defineConfig({
  testDir: "./tests/browser",
  retries: 0,
  use: { baseURL: `http://127.0.0.1:${port}`, browserName: "chromium", headless: true },
  webServer: {
    command: "pnpm run dev",
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      PAWBANGLA_D1_DATABASE_ID: "00000000-0000-4000-8000-000000000001",
      PAWBANGLA_D1_DATABASE_NAME: "pawbangla-local-test",
      PAWBANGLA_ENABLE_PREVIEW_AUTH: "",
    },
  },
});
