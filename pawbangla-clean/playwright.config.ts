import { defineConfig } from "@playwright/test";

const port = 4178;
export default defineConfig({
  testDir: "./tests/browser",
  testIgnore: ["**/native-workflows.spec.ts", "**/home-visual.spec.ts", "**/home-worker.spec.ts", "**/inner-07.spec.ts"],
  retries: 0,
  use: { baseURL: `http://127.0.0.1:${port}`, browserName: "chromium", headless: true },
  webServer: {
    command: "node scripts/serve-static.mjs",
    url: `http://127.0.0.1:${port}/pawbangla.html`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: { PAWBANGLA_TEST_PORT: String(port) },
  },
});
