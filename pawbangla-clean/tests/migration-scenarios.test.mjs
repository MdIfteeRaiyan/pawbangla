import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const first = readFileSync(new URL("../drizzle/0000_long_trish_tilby.sql", import.meta.url), "utf8");
const second = readFileSync(new URL("../drizzle/0001_community_posts.sql", import.meta.url), "utf8");
const third = readFileSync(new URL("../drizzle/0002_runtime_tables.sql", import.meta.url), "utf8");
const legacyCommunity = `CREATE TABLE IF NOT EXISTS community_posts (
  id TEXT PRIMARY KEY NOT NULL, owner_id TEXT NOT NULL, pet_name TEXT NOT NULL,
  caption TEXT NOT NULL, photo_key TEXT NOT NULL, photo_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', created_at INTEGER NOT NULL,
  approved_at INTEGER, reviewed_by TEXT
); CREATE INDEX IF NOT EXISTS community_posts_status_created_idx
ON community_posts(status, created_at);`;

test("fresh SQL sequence creates expected tables and indexes", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(first);
    db.exec(second);
    const rows = db.prepare("SELECT name FROM sqlite_master WHERE type IN ('table','index')").all().map(row => row.name);
    for (const name of ["adoptions", "community_posts", "adoptions_status_created_idx", "adoptions_owner_created_idx", "community_posts_status_created_idx"]) assert.ok(rows.includes(name), name);
    db.prepare("INSERT INTO adoptions (id, owner_id, caretaker_name, pet_name, species, area, details, photo_key, photo_type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run("synthetic", "synthetic-owner", "Test", "Test Pet", "Cat", "Test Area", "Test", "test/key", "image/jpeg", 1);
    assert.equal(db.prepare("SELECT count(*) AS count FROM adoptions").get().count, 1);
  } finally { db.close(); }
});

test("historical runtime-created community table blocks 0001 without deleting data", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(first);
    db.exec(legacyCommunity);
    db.prepare("INSERT INTO community_posts (id, owner_id, pet_name, caption, photo_key, photo_type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)").run("synthetic", "synthetic-owner", "Test Pet", "Test", "test/key", "image/jpeg", 1);
    assert.throws(() => db.exec(second), /already exists/);
    assert.equal(db.prepare("SELECT count(*) AS count FROM community_posts").get().count, 1);
  } finally { db.close(); }
});

test("repeating 0001 fails without altering existing rows", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(first);
    db.exec(second);
    db.prepare("INSERT INTO community_posts (id, owner_id, pet_name, caption, photo_key, photo_type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)").run("synthetic", "synthetic-owner", "Test Pet", "Test", "test/key", "image/jpeg", 1);
    assert.throws(() => db.exec(second), /already exists/);
    assert.equal(db.prepare("SELECT count(*) AS count FROM community_posts").get().count, 1);
  } finally { db.close(); }
});

test("fresh migration creates all eleven application tables and preserves representative records", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(first); db.exec(second); db.exec(third);
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map(row => row.name);
    assert.equal(tables.length, 11);
    db.prepare("INSERT INTO adoptions (id, owner_id, caretaker_name, pet_name, species, area, details, photo_key, photo_type, status, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
      .run("adopt-1", "owner-1", "Caretaker", "Pet", "Cat", "Dhaka", "Details", "adoptions/key", "image/jpeg", "approved", 123);
    db.prepare("INSERT INTO community_posts (id, owner_id, pet_name, caption, photo_key, photo_type, status, created_at) VALUES (?,?,?,?,?,?,?,?)")
      .run("post-1", "owner-1", "Pet", "Caption", "community/key", "image/jpeg", "pending", 124);
    db.prepare("INSERT INTO cat_alerts (id, owner_id, report_type, cat_description, event_time, location, details, contact_phone, photo_key, status, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
      .run("alert-1", "owner-1", "lost", "Cat", "2027-01-01", "Dhaka", "Details", "01000000000", "alerts/key", "approved", 125);
    db.prepare("INSERT INTO directory_listing_overrides (listing_id,address,division,coverage,service_type,source_url,source_label,maps_url,last_checked_date,verification_status,active,updated_at,updated_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)")
      .run("listing-1", "Address", "Dhaka", "Dhaka", "clinic", "https://example.invalid", "Source", "https://example.invalid/map", "2027-01-01", "unverified", 0, 126, "reviewer-1");
    assert.deepEqual({ ...db.prepare("SELECT id, owner_id, status, photo_key, created_at FROM adoptions").get() }, { id: "adopt-1", owner_id: "owner-1", status: "approved", photo_key: "adoptions/key", created_at: 123 });
    assert.equal(db.prepare("SELECT active FROM directory_listing_overrides WHERE listing_id='listing-1'").get().active, 0);
    assert.equal(db.prepare("SELECT species FROM cat_alerts WHERE id='alert-1'").get().species, "Cat");
    assert.equal(db.prepare("SELECT photo_key FROM community_posts WHERE id='post-1'").get().photo_key, "community/key");
    db.exec(third);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM adoptions").get().n, 1);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM directory_listing_overrides").get().n, 1);
  } finally { db.close(); }
});

test("legacy community table can receive additive runtime table migration without losing records", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(first); db.exec(legacyCommunity);
    db.prepare("INSERT INTO community_posts (id, owner_id, pet_name, caption, photo_key, photo_type, status, created_at) VALUES (?,?,?,?,?,?,?,?)")
      .run("legacy-1", "owner-1", "Pet", "Caption", "legacy/key", "image/png", "approved", 11);
    db.exec(third);
    assert.deepEqual({ ...db.prepare("SELECT id, owner_id, photo_key, status, created_at FROM community_posts").get() }, { id: "legacy-1", owner_id: "owner-1", photo_key: "legacy/key", status: "approved", created_at: 11 });
  } finally { db.close(); }
});

test("legacy likes with ambiguous duplicate keys fail closed before unique index creation", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(first); db.exec(second);
    db.exec("CREATE TABLE post_likes (target_type TEXT NOT NULL,target_id TEXT NOT NULL,user_id TEXT NOT NULL,created_at INTEGER NOT NULL)");
    db.exec("INSERT INTO post_likes VALUES ('adoption','a','u',1),('adoption','a','u',2)");
    assert.throws(() => db.exec(third), /UNIQUE constraint failed/);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM post_likes").get().n, 2);
  } finally { db.close(); }
});

test("read-only preflight reports legacy ledger conflict without printing user rows", () => {
  const root = mkdtempSync(join(tmpdir(), "pawbangla-preflight-"));
  const path = join(root, "legacy.sqlite");
  const db = new DatabaseSync(path);
  try {
    db.exec(first); db.exec(legacyCommunity);
    db.prepare("INSERT INTO community_posts (id, owner_id, pet_name, caption, photo_key, photo_type, created_at) VALUES (?,?,?,?,?,?,?)")
      .run("private-id", "private-owner", "Test", "PRIVATE CAPTION", "private/key", "image/jpeg", 1);
  } finally { db.close(); }
  try {
    const result = spawnSync(process.execPath, [fileURLToPath(new URL("../scripts/preflight-migrations.mjs", import.meta.url)), path], { encoding: "utf8" });
    assert.equal(result.status, 2);
    const report = JSON.parse(result.stdout);
    assert.equal(report.communityLedgerConflict, true);
    assert.equal(report.readyForUnattendedMigration, false);
    assert.doesNotMatch(result.stdout, /PRIVATE CAPTION|private-owner|private\/key/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
