import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const files = readdirSync(new URL("../drizzle/", import.meta.url)).filter(name => /^\d{4}_.+\.sql$/.test(name)).sort();
if (!files.length) throw Error("No SQL migrations found");
const db = new DatabaseSync(":memory:");
try {
  for (const file of files) db.exec(readFileSync(new URL(`../drizzle/${file}`, import.meta.url), "utf8"));
  const tables = new Set(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(row => row.name));
  for (const table of ["adoptions", "community_posts"]) if (!tables.has(table)) throw Error(`Migration output lacks ${table}`);
  const journal = JSON.parse(readFileSync(new URL("../drizzle/meta/_journal.json", import.meta.url), "utf8"));
  const journalTags = new Set(journal.entries.map(entry => entry.tag));
  const unjournaled = files.filter(file => !journalTags.has(file.slice(0, -4)));
  console.log(`migration_sql_applied=${files.length} tables=${tables.size} unjournaled=${unjournaled.length}`);
  if (unjournaled.length) console.log(`Known Phase 2 schema drift: ${unjournaled.join(", ")}`);
} finally {
  db.close();
}
