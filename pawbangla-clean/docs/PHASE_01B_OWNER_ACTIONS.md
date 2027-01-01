# Phase 01B owner actions before further release work

No production access or credential is needed to review the local patch. The following evidence is needed before anyone treats the foundation as release-ready:

1. **Cloudflare Builds:** confirm repository, production branch, root directory, build/deploy commands and latest deployed commit SHA. The earlier screenshot indicated `/pawbangla-clean/`, but current settings and deployed SHA are unverified.
2. **Historical credential review:** identify which Cloudflare, Firebase, Supabase, Resend or other credentials existed when the old deploy archives were created. The current pattern scan found no known-format secret, but cannot rule out custom tokens or encoded/binary material. If an active credential was exposed, revoke/rotate it at its provider, update deployment secrets, verify the replacement, then coordinate any remote history cleanup. Do not share credential values in an issue or chat.
3. **D1 migration preparation:** provide read-only production schema and migration-ledger metadata, a tested D1 export/restore opportunity, and separate private-media backup details. Do not run `db:migrate:cloudflare` until the forward plan in `MIGRATION_FORWARD_PLAN.md` is rehearsed and approved.
4. **API integration environment:** provide an isolated local runtime or staging Worker/D1 with synthetic Firebase users and non-production mail/storage sinks. This is required for endpoint and browser integration tests; static Chromium tests alone are insufficient.
5. **License:** choose the repository license if public reuse is intended. No `LICENSE` file was added without that choice.

No push, deployment, production migration, credential rotation or history rewrite is part of Phase 01B.
