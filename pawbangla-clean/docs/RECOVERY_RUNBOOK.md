# D1 and media recovery

The local exercise in `tests/recovery.test.mjs` uses a disposable SQLite database and synthetic media. It checks restored row count, owner, status, timestamp, hidden directory override, media key and file hash. It does not test Cloudflare D1 Time Travel, Supabase export, or production restore.

Before a production migration, the owner must arrange a restricted D1 export and private Supabase bucket copy at the **same write pause**. Store encrypted or access-controlled copies outside Git, record the UTC capture time, database identifier, object count and integrity hashes, and limit access to designated operators. Set a retention period and rehearse restoration on isolated staging bindings. Never copy personal rows into repository fixtures or logs.

Recovery sequence: pause writes and outgoing mail; identify the last consistent database and media point; restore D1 into an isolated database and media into a private staging bucket; compare all table counts, sample IDs/owners/statuses/timestamps, hidden overrides and every referenced media key; smoke the public and reviewer routes with synthetic access; switch bindings only after review; then resume writes. A Worker code rollback does not reverse a D1 schema change. Keep the old Worker version available until the forward migration has been checked. Confirm whether Cloudflare D1 Time Travel is enabled and usable for the actual database; it is not configured or verified here.

Owner responsibility: schedule exports and retention, protect storage and access, test staging restore, record a rollback operator and recovery window, and approve the production change. No production backup or restore was performed in Phase 03.
