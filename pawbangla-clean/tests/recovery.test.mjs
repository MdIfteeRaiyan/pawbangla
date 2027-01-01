import { test } from "node:test";
import assert from "node:assert/strict";
import { backup, DatabaseSync } from "node:sqlite";
import { copyFileSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";

test("synthetic D1 export and private media restore preserve ownership, status and references", async () => {
  const root = mkdtempSync(join(tmpdir(), "pawbangla-recovery-"));
  const original = join(root, "original.sqlite");
  const exported = join(root, "exported.sqlite");
  const media = join(root, "media");
  const restoredMedia = join(root, "restored-media");
  mkdirSync(media); mkdirSync(restoredMedia);
  const db = new DatabaseSync(original);
  try {
    for (const name of ["0000_long_trish_tilby", "0001_community_posts", "0002_runtime_tables"])
      db.exec(readFileSync(new URL(`../drizzle/${name}.sql`, import.meta.url), "utf8"));
    const key = "adoption-photo-1";
    writeFileSync(join(media, key), Buffer.from("synthetic-media-only"));
    db.prepare("INSERT INTO adoptions (id,owner_id,caretaker_name,pet_name,species,area,details,photo_key,photo_type,status,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
      .run("a1", "owner1", "Test", "Pet", "Cat", "Dhaka", "Test", key, "image/jpeg", "pending", 123);
    db.prepare("INSERT INTO directory_listing_overrides (listing_id,address,division,coverage,service_type,source_url,source_label,maps_url,last_checked_date,verification_status,active,updated_at,updated_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)")
      .run("hidden1", "Test", "Dhaka", "Dhaka", "clinic", "https://example.invalid", "Test", "https://example.invalid", "2027-01-01", "unverified", 0, 124, "reviewer1");
    await backup(db, exported);
    copyFileSync(join(media, key), join(restoredMedia, key));
  } finally { db.close(); }
  const restored = new DatabaseSync(exported, { readOnly: true });
  try {
    assert.deepEqual({ ...restored.prepare("SELECT id,owner_id,photo_key,status,created_at FROM adoptions").get() },
      { id: "a1", owner_id: "owner1", photo_key: "adoption-photo-1", status: "pending", created_at: 123 });
    assert.equal(restored.prepare("SELECT active FROM directory_listing_overrides WHERE listing_id='hidden1'").get().active, 0);
    assert.equal(restored.prepare("SELECT COUNT(*) AS n FROM adoptions").get().n, 1);
    const digest = path => createHash("sha256").update(readFileSync(path)).digest("hex");
    assert.equal(digest(join(media, "adoption-photo-1")), digest(join(restoredMedia, "adoption-photo-1")));
  } finally { restored.close(); rmSync(root, { recursive: true, force: true }); }
});
