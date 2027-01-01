# Architecture decisions — baseline

## ADR-1: Canonical working tree (proposed)

**Decision:** Treat `pawbangla-clean/` as the candidate production source for repair work. Preserve `pawbangla/` until a reviewed consolidation plan and owner approval.

**Evidence:** The owner's earlier Cloudflare Builds screenshot showed Git repository `MdIfteeRaiyan/pawbangla`, branch `main`, root `/pawbangla-clean/`, build `pnpm run build`, and deploy `pnpm run deploy:cloudflare`. Both tracked trees have 185 equivalent relative paths, but 15 differ in actual content, including nine API routes and `vite.config.ts`. GitHub pushes alone do not prove a deployment succeeded. Dashboard access is currently absent. The owner-side check is Workers & Pages → the Worker → Settings → Builds: confirm repository, production branch, root, build/deploy commands and latest deployment SHA before merging any tree.

**Consequence:** No tree is deleted now. Patches must be reviewed against `pawbangla-clean`, with intentional sibling differences documented. A later consolidation needs API parity tests and a rollback path.

## ADR-2: Preserve service architecture during repair

Keep Cloudflare Workers and D1, Firebase authentication, private Supabase image storage, and Resend mail where operational evidence supports them. Avoid framework migration or dependency upgrades during safety repairs. The current app uses Next route modules compiled by Vinext and Vite; its static iframe UI is a separate long-term architecture issue. Migrate it only after baseline tests and core user flows stabilize.

## ADR-3: Schema changes require a migration plan

Current schema is split between `db/schema.ts`, `drizzle/0000_long_trish_tilby.sql`, an unjournaled `drizzle/0001_community_posts.sql`, and request-time table creation/alteration in `app/api/_lib.ts`. Do not run new production migrations yet. Phase 2 should inventory live schema without exposing rows, build a compatibility migration, rehearse on an isolated copy, export/restore, then gate any owner-authorized production change.

## ADR-4: Identity and content safety

Firebase ID-token verification remains server-side. The preview-header fallback is a production risk if Firebase project configuration is absent; phase 1 must isolate it from production without bypassing real auth. Reviewer authorization remains server-side. Preserve free rehoming, consent, image metadata stripping, identity-gated contact, same-origin mutation checks, and area-level SOS coordinates. Public response objects must omit internal storage keys.

## ADR-5: Synthetic content boundary

The current production source contains clearly marked fictional adoption examples added after the historical audit. The new owner instruction allows synthetic fixtures only in tests/staging. Phase 1 should remove those profiles from the production artifact and replace their role with a truthful empty/loading/error journey. Local stock images may remain only where they do not imply actual animals or outcomes, subject to the owner-approved content policy.

## Unresolved

The companion detailed code audit was referenced but not supplied. Current Cloudflare build settings, D1 state, Firebase project, Supabase bucket privacy, Resend delivery, and backup capability were not accessible. No architecture claim about their production state is a pass.
