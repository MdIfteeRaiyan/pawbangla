import { defineConfig } from "@playwright/test";

const port = 4180;
export default defineConfig({
  testDir: "./tests/browser",
  testMatch: ["**/native-workflows.spec.ts", "**/home-visual.spec.ts", "**/home-worker.spec.ts", "**/inner-07.spec.ts"],
  retries: 0,
  use: { baseURL: `http://127.0.0.1:${port}`, browserName: "chromium", headless: true },
  webServer: {
    command: "node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js dev --config dist/server/wrangler.json --local --persist-to .wrangler/native-tests --ip 127.0.0.1 --port 4180 --inspector-port 0",
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: { PAWBANGLA_D1_DATABASE_ID: "00000000-0000-4000-8000-000000000001", PAWBANGLA_D1_DATABASE_NAME: "pawbangla-ci-fixture", CLOUDFLARE_API_TOKEN: "", CF_API_TOKEN: "", WRANGLER_SEND_METRICS: "false" },
  },
});
