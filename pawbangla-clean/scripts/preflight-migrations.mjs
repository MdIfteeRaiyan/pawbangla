// Read-only metadata check for an isolated SQLite export. Never prints user rows.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const path = process.argv[2];
if (!path) throw Error("Usage: node scripts/preflight-migrations.mjs <isolated-d1-export.sqlite>");
const reference = new DatabaseSync(":memory:");
const candidate = new DatabaseSync(resolve(path), { readOnly: true });
const sql = ["0000_long_trish_tilby", "0001_community_posts", "0002_runtime_tables"];
const legacyOptional = new Set(["cat_alerts.species", "cat_alert_subscribers.unsubscribe_token", "cat_alert_email_queue.last_error"]);
let blocked = false;
try {
  for (const tag of sql) reference.exec(readFileSync(new URL(`../drizzle/${tag}.sql`, import.meta.url), "utf8"));
  const referenceTables = reference.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map(row => row.name);
  const actualTables = new Set(candidate.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(row => row.name));
  const missingTables = referenceTables.filter(name => !actualTables.has(name));
  const incompatible = [];
  const additive = [];
  for (const table of referenceTables) {
    if (!actualTables.has(table)) continue;
    const expected = reference.prepare(`PRAGMA table_info(${table})`).all();
    const actual = new Map(candidate.prepare(`PRAGMA table_info(${table})`).all().map(column => [column.name, column]));
    for (const column of expected) {
      const found = actual.get(column.name);
      if (!found) {
        const identifier = `${table}.${column.name}`;
        (legacyOptional.has(identifier) ? additive : incompatible).push(identifier);
      } else if (found.type.toUpperCase() !== column.type.toUpperCase()) {
        incompatible.push(`${table}.${column.name}:type`);
      }
    }
  }
  let duplicateLikeGroups = 0;
  if (actualTables.has("post_likes") && !incompatible.some(value => value.startsWith("post_likes."))) {
    duplicateLikeGroups = candidate.prepare("SELECT COUNT(*) AS n FROM (SELECT 1 FROM post_likes GROUP BY target_type,target_id,user_id HAVING COUNT(*)>1)").get().n;
  }
  const ledger = actualTables.has("d1_migrations")
    ? candidate.prepare("SELECT name FROM d1_migrations ORDER BY id").all().map(row => row.name)
    : [];
  const unknownLedger = ledger.filter(name => !sql.some(tag => name === `${tag}.sql`));
  const missingLedger = sql.filter(tag => !ledger.includes(`${tag}.sql`));
  const communityLedgerConflict = actualTables.has("community_posts") && missingLedger.includes("0001_community_posts");
  blocked = incompatible.length > 0 || duplicateLikeGroups > 0 || unknownLedger.length > 0 || additive.length > 0 || communityLedgerConflict;
  console.log(JSON.stringify({
    tablesPresent: referenceTables.length - missingTables.length,
    tablesExpected: referenceTables.length,
    missingTables,
    incompatible,
    legacyColumnsNeedingReviewedAlter: additive,
    duplicateLikeGroups,
    migrationLedger: ledger,
    missingLedger,
    unknownLedger,
    communityLedgerConflict,
    readyForUnattendedMigration: !blocked && missingTables.length === referenceTables.length,
  }, null, 2));
} finally { reference.close(); candidate.close(); }
if (blocked) process.exitCode = 2;
