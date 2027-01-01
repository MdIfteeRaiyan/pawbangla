import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const files = readdirSync(new URL("../drizzle/", import.meta.url)).filter(name => /^\d{4}_.+\.sql$/.test(name)).sort();
if (!files.length) throw Error("No SQL migrations found");
const db = new DatabaseSync(":memory:");
try {
  for (const file of files) db.exec(readFileSync(new URL(`../drizzle/${file}`, import.meta.url), "utf8"));
  const tables = new Set(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(row => row.name));
  const expectedTables = ["adoptions", "community_posts", "post_likes", "pawbangla_accounts", "cat_alerts", "cat_alert_subscribers", "cat_alert_email_queue", "user_reports", "directory_listing_overrides", "identity_checks", "reviewer_notification_queue", "moderation_events", "account_deletions"];
  for (const table of expectedTables) if (!tables.has(table)) throw Error(`Migration output lacks ${table}`);
  for (const [table, columns] of Object.entries({
    post_likes: ["target_type", "target_id", "user_id", "created_at"],
    cat_alerts: ["species", "photo_key", "status", "resolved_at"],
    cat_alert_subscribers: ["unsubscribe_token"],
    cat_alert_email_queue: ["last_error"],
    directory_listing_overrides: ["active", "updated_by"],
    moderation_events: ["actor_id", "from_status", "to_status", "reason"],
    account_deletions: ["user_id", "status", "requested_at", "completed_at"],
  })) {
    const present = new Set(db.prepare(`PRAGMA table_info(${table})`).all().map(row => row.name));
    for (const column of columns) if (!present.has(column)) throw Error(`Migration output lacks ${table}.${column}`);
  }
  const likesIndex = db.prepare("PRAGMA index_list(post_likes)").all();
  if (!likesIndex.some(index => index.unique && index.name === "post_likes_unique_idx")) throw Error("Missing unique likes index");
  const journal = JSON.parse(readFileSync(new URL("../drizzle/meta/_journal.json", import.meta.url), "utf8"));
  const tags = journal.entries.map(entry => entry.tag);
  const journalTags = new Set(tags);
  if (journalTags.size !== tags.length || tags.some((tag, index) => tag !== files[index]?.slice(0, -4))) throw Error("Migration journal order or uniqueness differs from SQL files");
  const unjournaled = files.filter(file => !journalTags.has(file.slice(0, -4)));
  console.log(`migration_sql_applied=${files.length} tables=${tables.size} unjournaled=${unjournaled.length}`);
  if (unjournaled.length) throw Error(`Unjournaled migrations: ${unjournaled.join(", ")}`);
} finally {
  db.close();
}
