# Phase 01B migration finding and forward plan

**Gate: blocked. No production D1 migration was applied.** The canonical schema currently declares four tables, while request handlers create eleven tables. `0000_long_trish_tilby.sql` is journaled and creates `adoptions`; `0001_community_posts.sql` creates `community_posts` but is absent from `drizzle/meta/_journal.json`. A live database may already have `community_posts` because the request handler creates it on demand. The runtime `post_likes` table also has a composite primary key and check constraint absent from `db/schema.ts`.

Local SQLite tests show that `0000` followed by `0001` succeeds on a fresh database. If the runtime community table exists, `0001` fails with a duplicate-table error and preserves existing rows. Repeating `0001` also fails without removing data. These tests cannot establish the live D1 schema, the Cloudflare migration ledger, or compatibility with all routes.

Before a production change:

1. Obtain a read-only inventory of production D1 `sqlite_master`, `PRAGMA table_info`, indexes, foreign keys and Cloudflare's migration ledger. Record schema only, never user rows in logs.
2. Export D1 and verify an isolated restore. Back up private media separately and record a Worker rollback procedure.
3. Define all eleven tables and constraints in the canonical schema. Resolve `post_likes` by comparing actual live definitions and preserving existing likes.
4. Write a **new forward migration** that handles both fresh and runtime-created tables without dropping data. Preserve prior migration files and ledger entries; decide how to account for unjournaled `0001` only after inspecting the live ledger.
5. Rehearse fresh initialization, an anonymized existing-schema upgrade, repeat/partial-failure behavior, indexes, constraints, and representative route queries against isolated D1 databases.
6. Require owner approval for the backed-up production migration and deployment window. Verify schema and route health afterward; restore/roll back according to the rehearsal if necessary.

The CI integrity check remains intentionally red for the unjournaled file. Phase 03 schema reconciliation depends on the live schema inventory and restore rehearsal.
