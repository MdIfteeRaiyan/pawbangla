import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { validateBuildConfig } from "../scripts/validate-config.mjs";

const root = new URL("../", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");

test("production adoption UI contains no fictional profiles", () => {
  assert.equal(existsSync(new URL("public/adoption-demo.js", root)), false);
  assert.doesNotMatch(read("public/pawbangla.html"), /adoption-demo\.js|illustrative profiles/i);
});

test("database-only workflows do not require image-storage configuration", () => {
  for (const path of [
    "adoptions/route.ts", "cat-alerts/[id]/route.ts", "cat-alerts/route.ts",
    "cat-alerts/subscription/route.ts", "cat-alerts/unsubscribe/route.ts",
    "community/route.ts", "directory/route.ts", "identity-check/route.ts",
    "likes/route.ts", "reports/route.ts",
  ]) {
    const source = read(`app/api/${path}`);
    assert.match(source, /databaseRuntime\(/, path);
    assert.doesNotMatch(source, /runtime\(\)\.db/, path);
  }
});

test("unsigned preview identity cannot authorize a Worker request", () => {
  const auth = read("app/firebase-auth.ts");
  assert.doesNotMatch(auth, /oai-authenticated-user|PAWBANGLA_ENABLE_PREVIEW_AUTH/);
  assert.match(auth, /return token \? verifyFirebaseIdToken\(token\) : null/);
});

test("the production app has one package and lockfile", () => {
  const repository = new URL("../../", import.meta.url);
  assert.equal(existsSync(new URL("pawbangla/package.json", repository)), false);
  assert.equal(existsSync(new URL("pawbangla/pnpm-lock.yaml", repository)), false);
  assert.equal(existsSync(new URL("pawbangla-clean/pnpm-lock.yaml", repository)), true);
});

test("build configuration fails closed on absent D1 and preview auth", () => {
  assert.throws(() => validateBuildConfig({ CI: "true" }, true), /PAWBANGLA_D1_DATABASE_ID/);
  assert.throws(() => validateBuildConfig({ CI: "true", PAWBANGLA_D1_DATABASE_ID: "00000000-0000-4000-8000-000000000000" }, true), /PAWBANGLA_D1_DATABASE_ID/);
  assert.throws(() => validateBuildConfig({ PAWBANGLA_ENABLE_PREVIEW_AUTH: "true" }, true), /Preview-header authentication/);
  assert.throws(() => validateBuildConfig({ PAWBANGLA_D1_DATABASE_ID: "not-a-uuid" }, true), /must be a UUID/);
  assert.equal(validateBuildConfig({ CI: "true", PAWBANGLA_D1_DATABASE_ID: "00000000-0000-4000-8000-000000000001" }, true).databaseId, "00000000-0000-4000-8000-000000000001");
});
