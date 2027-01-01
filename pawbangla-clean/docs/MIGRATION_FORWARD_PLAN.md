# Phase 03 D1 migration plan

**Production execution remains blocked.** No live D1 schema, Cloudflare migration ledger, or verified backup was available. The SQL in `drizzle/` is the versioned deployment source; `db/schema.ts` mirrors all eleven tables for typed access and future diffs. Request handlers still create tables until a backed-up production cutover verifies compatibility. `drizzle/meta/_journal.json` is repository metadata, **not** Cloudflare's `d1_migrations` ledger.

## Root cause and local resolution

`0001_community_posts.sql` existed without a repository journal entry. Runtime DDL could already create `community_posts`, so Wrangler applying 0001 to such a database would fail at `CREATE TABLE`. The previous four-table Drizzle declaration disagreed with eleven runtime tables, including a missing composite key on `post_likes`. The repository journal now orders 0000, 0001 and new additive `0002_runtime_tables.sql`. The latter creates nine managed tables if absent, adds expected indexes, and makes likes unique even when a legacy `post_likes` table lacks its primary key. Existing duplicate likes cause an error and require human review; no records are silently discarded. Older SOS tables may lack three additive columns and require a reviewed upgrade before runtime DDL can be removed.

The local migration gate verifies a fresh eleven-table schema, columns, journal order and the likes uniqueness index. Synthetic tests cover a runtime-created community table, repeated 0001, preserved adoption/community/SOS/directory fields, and conflicting likes. This is **not** proof of an existing Cloudflare D1 upgrade. `0001` is not edited retrospectively.

## Read-only production preflight

Use an authorized, access-controlled D1 export or read-only schema queries. Never put user rows or secrets in Git or issue logs. Collect:

```sql
SELECT name, type, sql FROM sqlite_master WHERE type IN ('table','index') ORDER BY name;
SELECT id, name, applied_at FROM d1_migrations ORDER BY id;
PRAGMA table_info(community_posts);
PRAGMA table_info(post_likes);
PRAGMA index_list(post_likes);
PRAGMA table_info(cat_alerts);
PRAGMA table_info(cat_alert_subscribers);
PRAGMA table_info(cat_alert_email_queue);
SELECT COUNT(*) AS duplicate_groups FROM (
  SELECT 1 FROM post_likes GROUP BY target_type,target_id,user_id HAVING COUNT(*) > 1
);
```

Run `node scripts/preflight-migrations.mjs <isolated-export.sqlite>` on a protected local copy. It prints table/column names, ledger names and duplicate **counts** only. A conflict or missing legacy column exits 2. Its output is advisory: `readyForUnattendedMigration` is true only for an empty database, and the script never mutates a database.

## Controlled upgrade after owner approval

1. Confirm the exact Worker deployment SHA, D1 binding and `migrations_dir`. Stop writes during the upgrade. Export D1 and private Supabase objects to restricted storage, record a D1 Time Travel bookmark if available, and rehearse restoration in staging.
2. Compare live schema and ledger to the versioned SQL. If `community_posts` exists but 0001 is absent from `d1_migrations`, verify every 0001 column, primary key and index and representative row preservation. Only then reconcile **Cloudflare's** migration ledger in the isolated rehearsal and repeat with the backed-up production database in the approved window. Never mark an incompatible table as migrated. If 0000 is similarly missing, inspect it too.
3. For older SOS tables, apply only the reviewed nullable `unsubscribe_token`/`last_error` and defaulted `species` additions that are actually missing. Verify the original rows, IDs and timestamps afterward. If duplicate likes exist, stop and resolve with the owner; choosing one would erase activity history.
4. Run Cloudflare's migration command against staging first, then verify all eleven tables, constraints, indexes and route queries. Re-run the migration command to confirm the ledger prevents reapplication. Production use requires the same verified plan and owner approval.
5. Only after deployment and health checks, remove request-time DDL in a separate reviewed change. The app should then return 503 on missing schema. The directory already returns 503 instead of falling back to records that may have been hidden.

Rollback application code by reverting the deployment to the prior Worker version. Schema migrations are forward-only; restore D1 and matching private media from a rehearsed point if rollback of data is required. Keep writes paused until data and media are consistent. See `RECOVERY_RUNBOOK.md`.
