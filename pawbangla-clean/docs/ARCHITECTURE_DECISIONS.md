# Architecture decisions — baseline

## ADR-1: Canonical working tree (local branch)

**Decision:** `pawbangla-clean/` is the sole tracked app source on local branch `repair/phase-01`. The tracked sibling tree was retired after comparing all 185 paths and migrating database-only behavior in ten API routes. Git history retains the original files. Production cutover remains owner-blocked until dashboard settings and the latest deployed SHA are checked.

**Evidence:** The owner's earlier Cloudflare Builds screenshot showed Git repository `MdIfteeRaiyan/pawbangla`, branch `main`, root `/pawbangla-clean/`, build `pnpm run build`, and deploy `pnpm run deploy:cloudflare`. Both tracked trees had 185 equivalent relative paths, but 15 differed in content, including ten API routes and `vite.config.ts`. The sibling routes' `databaseRuntime()` calls were carried into the canonical tree so database reads do not depend on Supabase configuration. Dashboard access is currently absent. The owner-side check is Workers & Pages → the Worker → Settings → Builds: confirm repository, production branch, root, build/deploy commands and latest deployment SHA before merge or deployment.

**Consequence:** No push or deployment was made. Untracked local folders under the retired path were not touched. Before merge, rollback is to abandon this local branch. After merge, restore prior paths from Git history and verify the Cloudflare root before any redeploy.

## ADR-2: Preserve service architecture during repair

Keep Cloudflare Workers and D1, Firebase authentication, private Supabase image storage, and Resend mail where operational evidence supports them. Avoid framework migration or dependency upgrades during safety repairs. The current app uses Next route modules compiled by Vinext and Vite; its static iframe UI is a separate long-term architecture issue. Migrate it only after baseline tests and core user flows stabilize.

## ADR-3: Schema changes require a migration plan

Current schema is split between `db/schema.ts`, `drizzle/0000_long_trish_tilby.sql`, an unjournaled `drizzle/0001_community_posts.sql`, and request-time table creation/alteration in `app/api/_lib.ts`. Do not run new production migrations yet. Phase 2 should inventory live schema without exposing rows, build a compatibility migration, rehearse on an isolated copy, export/restore, then gate any owner-authorized production change.

## ADR-4: Identity and content safety

Firebase ID-token verification remains server-side. The unsigned preview-header fallback and unused `chatgpt-auth.ts` were removed from the canonical source; builds reject `PAWBANGLA_ENABLE_PREVIEW_AUTH`. Staging API tests remain to verify the deployed path. Reviewer authorization remains server-side. Preserve free rehoming, consent, image metadata stripping, identity-gated contact, same-origin mutation checks, and area-level SOS coordinates. Public response objects must omit internal storage keys.

## ADR-5: Synthetic content boundary

The fictional adoption gallery, script, and eight profile photos were removed from the production source on this branch. The real adoption feed remains, but its loading/error/empty behavior still needs a later workflow repair. The generic home hero stock image remains explicitly illustrative; it does not identify an available animal.

## Unresolved

The companion detailed code audit was referenced but not supplied. Current Cloudflare build settings, D1 state, Firebase project, Supabase bucket privacy, Resend delivery, and backup capability were not accessible. No architecture claim about their production state is a pass.

## ADR-6: Phase 01B dependency remediation

Move Next to the patched 16.4.5 release while retaining the pinned React, Vinext, Vite and Cloudflare plugin lines. Move the connector-only Zod dependency to 4.6.6 and use its v3 compatibility import in the preview protocol. Remove unused Recharts and its chart wrapper. Pin patched transitive browserslist, source-map-js and Sharp in the lockfile. The exact advisory inventory and remaining low/moderate issues are in `DEPENDENCY_ADVISORIES.md`. A detached clean install, typecheck, build and static browser smoke passed locally; remote CI and Worker API integration remain open. No audit rule is suppressed.

## ADR-7: Forward migration over retrospective ledger repair

The unjournaled `0001` is valid on a fresh SQLite database but fails when runtime DDL already created `community_posts`. Do not insert a journal row or edit applied migration history to quiet CI. `MIGRATION_FORWARD_PLAN.md` records the live-schema inventory, backup, compatibility migration and rehearsal needed before production. The integrity gate intentionally stays blocked.

## ADR-8: Phase 02 identity and session boundary

Firebase RS256/JWKS verification remains the sole production identity source. The session uses the verified Firebase ID token in a short-lived `__Host-` HttpOnly cookie; the former cookie name is cleared on sign-in and sign-out. Reviewer and owner authority now requires configured Firebase UIDs instead of matching email addresses. Missing role UIDs fail closed, so owner configuration must precede deployment. Sensitive account deletion also requires a token whose `auth_time` is within five minutes. See `AUTH_ARCHITECTURE.md` for revocation and cross-service deletion limits.

## ADR-9: Separate release branch

Continue local work on `repair/phase-01`. The eventual remote branch proposed by the owner is `release/pawbangla-next`, separate from production `main`. No push, merge, Cloudflare production setting change or deployment occurs in Phase 02. The migration and live-environment gates remain blocked.

## ADR-10: Phase 03 forward-only D1 baseline

`drizzle/` SQL is the deployment source; `db/schema.ts` mirrors eleven tables for typed development. The repository journal now records 0000, 0001 and new additive 0002, while Cloudflare's independent `d1_migrations` ledger must be inspected separately. Runtime DDL remains until an actual existing D1 schema is inventoried, backed up and upgraded. `scripts/preflight-migrations.mjs` rejects duplicate likes, incompatible columns and a runtime-created community table absent from the Cloudflare ledger. A fresh local migration and synthetic SQLite preservation/recovery pass do not establish production compatibility. `MIGRATION_FORWARD_PLAN.md` is the controlled cutover sequence.
