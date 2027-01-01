import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const first = readFileSync(new URL("../drizzle/0000_long_trish_tilby.sql", import.meta.url), "utf8");
const second = readFileSync(new URL("../drizzle/0001_community_posts.sql", import.meta.url), "utf8");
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
