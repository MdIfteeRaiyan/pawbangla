# Repair tracker — baseline 2027-01-01

The supplied audit covers `main` at `4d1aac1`. Current HEAD is `1b8a0aef9eb84534e756b9cde7b1d758040fe0e6`. Historical live observations are evidence to retest, not current production proof. The companion `workspace/pawbangla-audit/code-audit.md` was not supplied.

## Baseline evidence

- Branch `main`, origin `MdIfteeRaiyan/pawbangla`. Untracked `PawBangla-header-deploy-stability-revised.patch`, `pawbangla/pawbangla/`, `pawbangla/unmad/` were preserved.
- Earlier owner Cloudflare Builds screenshot showed `/pawbangla-clean/`, production branch `main`, build `pnpm run build`, deploy `pnpm run deploy:cloudflare`. Dashboard is inaccessible now; proposed canonical tree is `pawbangla-clean`, pending owner recheck of Build root and deployed commit.
- Both trees had 185 matching tracked relative paths. Fifteen differed in content: README, ten API routes, lockfile, workspace file, favicon, and Vite config.
- Node 26.15.1; `node --check public/adoption-demo.js`, `node_modules/.bin/tsc.cmd --noEmit`, `npm.cmd run lint`, `npm.cmd run build` passed in `pawbangla-clean`. No clean install: pnpm is unavailable and node_modules is a junction. No test script or CI workflow was found.
- Browser/native host unavailable; no screenshots, mobile, keyboard or screen-reader pass. No staging users or isolated D1 fixture. No live mutations performed.

## Audit ID map

| ID | Severity | Issue | Evidence | Path/function | Phase | Acceptance test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CR-1 | Critical | Duplicate app trees | 185 tracked sibling paths retired on repair branch; ten database-only route changes migrated | `pawbangla-clean/app/api/`; root `README.md` | 1 | Confirm one build root and parity | code complete, locally verified; production cutover owner-blocked |
| CR-2 | Critical | Schema and migration drift | Audit §5; current source where noted | `app/api/_lib.ts; db/schema.ts; drizzle` | 2 | Fresh and migrated D1 schemas match | reproduced |
| CR-3 | Critical | Preview header impersonation | Fallback and unused helper removed; build rejects old flag | `app/firebase-auth.ts; vite.config.ts` | 1 | Forged headers fail in production build | code complete, unit checked; staging API test pending |
| CR-4 | Critical | Committed deploy archives | Six tracked archives removed; three pairs identical; safe member and redacted history scans found no high-confidence patterns | Git history; `.gitignore`; `scripts/audit-archives.mjs` | 1 | Safe archive inventory and secret scan | current files clean; historical exposure unresolved pending owner review |
| CR-5 | Critical | No backup/restore/rollback | Audit §5; current source where noted | `docs; drizzle` | 2 | Isolated export and restore rehearsal | open |
| CR-6 | Critical | SOS data and takedown safety | Audit §5; current source where noted | `app/api/cat-alerts/route.ts; _mail.ts` | 2 | No internal keys, direct takedown, bounded mail | photoKey reproduced |
| CR-7 | Critical | Iframe monolith | Audit §5; current source where noted | `app/page.tsx; app/[space]/page.tsx` | 3 | Route content and per-space fetch tests | reproduced |
| M1 | Major live | Auth unavailable | Audit §2; current source where noted | `app/firebase-auth.ts; public/login.html` | 4 | Synthetic staging sign-in and posting | historical live, config unknown |
| M2 | Major live | Loading mistaken for empty | Audit §2; current source where noted | `public/pawbangla.html` | 1 | Slow, empty, failure states and retry | reproduced |
| M3 | Major live | Bangla incomplete and overflow | Audit §2; current source where noted | `public/*.html` | 3 | EN/BN route, reload and width tests | partially fixed |
| M4 | Major live | Care guides empty | Audit §2; current source where noted | `public/pawbangla.html` | 1 | Honest coming-soon label or sourced guides | reproduced |
| M5 | Major live | Gated forms waste effort | Audit §2; current source where noted | `public/pawbangla.html` | 3 | Gate before input or save draft | open |
| M6 | Major live | Hero video blank | Audit §2; current source where noted | `public/premium.css; pawbangla.html` | 3 | Visual test; no hidden video load | code changed, visual unknown |
| M7 | Major live | Silent failures | Audit §2; current source where noted | `public/pawbangla.html` | 3 | Actionable feedback on each branch | open |
| M8 | Major live | Identity trust and public reviewer policy | Audit §2; current source where noted | `public/review.html; pawbangla.html` | 1 | No unsafe ID invitation or public internals | open |
| M9 | Major live | Signed-out delete control | Audit §2; current source where noted | `public/account.html; app/api/me/route.ts` | 2 | Unauth denied; isolated deletion test | open |
| M10 | Major live | Directory data and phone quality | Audit §2; current source where noted | `app/directory-data.ts; public/pawbangla.html` | 3 | Deduped dialable numbers | open |
| m1 | Minor live | Directory all-at-once and fixed Maps | Audit §3; current source where noted | `public/pawbangla.html` | 3 | Incremental results and scoped Maps | open |
| m2 | Minor live | Adoption labels and result count | Audit §3; current source where noted | `public/pawbangla.html` | 3 | Accessible labels, count and clear | open |
| m3 | Minor live | Phone validation and truncation | Audit §3; current source where noted | `public/pawbangla.html; app/api` | 3 | BD validation and counters | open |
| m4 | Minor live | SOS date URL and repeat modal | Audit §3; current source where noted | `public/pawbangla.html` | 3 | Locale date and remembered dismissal | open |
| m5 | Minor live | Reviewer tab semantics | Audit §3; current source where noted | `public/review.html` | 3 | Keyboard tabs and panels | open |
| m6 | Minor live | Terms contact and retention | Audit §3; current source where noted | `public/privacy.html; terms.html` | 3 | Owner-approved retention and contact | needs owner policy |
| m7 | Minor live | Year and URL consistency | Audit §3; current source where noted | `public/*.html` | 3 | Current year and canonical paths | open |
| m8 | Minor live | Double-click dialog toggle | Audit §3; current source where noted | `public/pawbangla.html` | 3 | Repeat open leaves dialog open | open |
| m9 | Minor live | Skip link and subpage H1 | Audit §3; current source where noted | `app/[space]/page.tsx; public/pawbangla.html` | 3 | Skip target and visible H1 | open |
| CMA-1 | Major code | No IP or global throttling | Audit §5; current source where noted | `app/api` | 2 | Synthetic abuse limited | open |
| CMA-2 | Major code | Racy daily account caps | Audit §5; current source where noted | `app/api` | 2 | Concurrent requests respect cap | open |
| CMA-3 | Major code | Synchronous email fan-out and plaintext tokens | Audit §5; current source where noted | `app/api/cat-alerts/_mail.ts` | 2 | Bounded retry queue and token hashing | open |
| CMA-4 | Major code | Flat reviewer power and no audit | Audit §5; current source where noted | `app/api/_lib.ts; admin` | 2 | Scoped logged decisions | open |
| CMA-5 | Major code | Hard limits without pagination | Audit §5; current source where noted | `app/api` | 2 | Cursor reaches old records | open |
| CMA-6 | Major code | Incomplete non-atomic deletion | Audit §5; current source where noted | `app/api/me/route.ts` | 2 | Isolated deletion/recovery test | open |
| CMA-7 | Major code | Silent directory DB fallback | Audit §5; current source where noted | `app/api/directory/route.ts` | 2 | Error never resurrects listing | open |
| CMA-8 | Major code | Raw error messages | Audit §5; current source where noted | `app/api/adoptions; community; cat-alerts` | 2 | No internal error detail leaks | open |
| CMA-9 | Major code | Body size trusts content-length | Audit §5; current source where noted | `app/api` | 2 | Oversize chunked body rejected | open |
| CMA-10 | Major code | Unrestricted safeLink scheme | Audit §5; current source where noted | `public/pawbangla.html` | 1 | javascript and data URLs rejected | reproduced |
| CMA-11 | Major code | Sparse foreign keys and constraints | Audit §5; current source where noted | `db/schema.ts; drizzle` | 2 | Invalid relations rejected | open |
| CMA-12 | Major code | Raw token session without revocation | Audit §5; current source where noted | `app/firebase-auth.ts` | 2 | Revoked token denied | open |
| CMA-13 | Major code | No observability | Audit §5; current source where noted | `app/api; docs` | 4 | Health and alert runbook | open |
| CMA-14 | Major code | Env docs and types gaps | Audit §5; current source where noted | `cloudflare-env.d.ts; README.md` | 1 | Typed example and accurate setup | open |
| CMA-15 | Major code | i18n is only a toggle | Audit §5; current source where noted | `public/*.html` | 3 | All static and dynamic text translated | reproduced |
| CMA-16 | Major code | SEO basics missing | Audit §5; current source where noted | `app/layout.tsx; app/page.tsx` | 3 | Canonical robots sitemap checks | open |
| CMA-17 | Major code | Unused component and dependency weight | Audit §5; current source where noted | `components/ui; package.json` | 3 | Usage and bundle audit | open |
| CMA-18 | Major code | Template notes API | Unused examples removed from active tree | `examples/d1` | 1 | Template API absent from release | code complete, locally verified |
| Cmi-1 | Minor code | Hardcoded directory | Audit §5; current source where noted | `app/directory-data.ts` | 3 | Focused negative or accessibility test | open |
| Cmi-2 | Minor code | No Bangla directory search | Audit §5; current source where noted | `public/pawbangla.html` | 3 | Focused negative or accessibility test | open |
| Cmi-3 | Minor code | Hotlinked stock video | Audit §5; current source where noted | `public/pawbangla.html` | 3 | Focused negative or accessibility test | open |
| Cmi-4 | Minor code | No image thumbnails or dimensions | Audit §5; current source where noted | `public/pawbangla.html` | 3 | Focused negative or accessibility test | open |
| Cmi-5 | Minor code | Sanitizer lacks decode/re-encode | Audit §5; current source where noted | `app/api/_lib.ts` | 3 | Focused negative or accessibility test | open |
| Cmi-6 | Minor code | Dialog focus and return | Audit §5; current source where noted | `public/*.html` | 3 | Focused negative or accessibility test | open |
| Cmi-7 | Minor code | Silent field truncation | Audit §5; current source where noted | `public/pawbangla.html` | 3 | Focused negative or accessibility test | open |
| Cmi-8 | Minor code | Digit-count phone validation | Audit §5; current source where noted | `app/api` | 3 | Focused negative or accessibility test | open |
| Cmi-9 | Minor code | Display-name impersonation | Audit §5; current source where noted | `app/api/account/route.ts` | 3 | Focused negative or accessibility test | open |
| Cmi-10 | Minor code | Admin no-op races | Audit §5; current source where noted | `app/api/admin` | 3 | Focused negative or accessibility test | open |
| Cmi-11 | Minor code | No restore/unhide | Audit §5; current source where noted | `app/api/admin` | 3 | Focused negative or accessibility test | open |
| Cmi-12 | Minor code | No banned-user state | Audit §5; current source where noted | `db/schema.ts` | 3 | Focused negative or accessibility test | open |
| Cmi-13 | Minor code | Legal controller and URL hygiene | Audit §5; current source where noted | `public/privacy.html; public/terms.html` | 3 | Focused negative or accessibility test | open |
| Cmi-14 | Minor code | Two data access styles | Audit §5; current source where noted | `db; app/api` | 3 | Focused negative or accessibility test | open |
| R1 | Roadmap | Canonical tree and archive safety | Audit §8; current source where noted | `mapped issues` | 1/2 | Mapped phase gate | open |
| R2 | Roadmap | Auth and preview removal | Audit §8; current source where noted | `mapped issues` | 1/2 | Mapped phase gate | open |
| R3 | Roadmap | Distinct loading states | Audit §8; current source where noted | `mapped issues` | 1/2 | Mapped phase gate | open |
| R4 | Roadmap | Complete Bangla | Audit §8; current source where noted | `mapped issues` | 1/2 | Mapped phase gate | open |
| R5 | Roadmap | Honest care content | Audit §8; current source where noted | `mapped issues` | 1/2 | Mapped phase gate | open |
| R6 | Roadmap | Identity trust model | Audit §8; current source where noted | `mapped issues` | 1/2 | Mapped phase gate | open |
| R7 | Roadmap | Schema truth | Audit §8; current source where noted | `mapped issues` | 1/2 | Mapped phase gate | open |
| R8 | Roadmap | Backup and restore rehearsal | Audit §8; current source where noted | `mapped issues` | 1/2 | Mapped phase gate | open |
| R9 | Roadmap | SOS privacy and takedown | Audit §8; current source where noted | `mapped issues` | 1/2 | Mapped phase gate | open |
| R10 | Roadmap | Domain and honest launch scope | Audit §8; current source where noted | `mapped issues` | 1/2 | Mapped phase gate | open |
| R11 | Roadmap | Gate forms and preserve drafts | Audit §8; current source where noted | `mapped issues` | 2/3 | Mapped phase gate | open |
| R12 | Roadmap | Directory quality and pagination | Audit §8; current source where noted | `mapped issues` | 2/3 | Mapped phase gate | open |
| R13 | Roadmap | Rate body and error controls | Audit §8; current source where noted | `mapped issues` | 2/3 | Mapped phase gate | open |
| R14 | Roadmap | Bounded email queue | Audit §8; current source where noted | `mapped issues` | 2/3 | Mapped phase gate | open |
| R15 | Roadmap | Cursor pagination and per-space loading | Audit §8; current source where noted | `mapped issues` | 2/3 | Mapped phase gate | open |
| R16 | Roadmap | Headers health monitoring | Audit §8; current source where noted | `mapped issues` | 2/3 | Mapped phase gate | open |
| R17 | Roadmap | Reviewer audit and self-review block | Audit §8; current source where noted | `mapped issues` | 2/3 | Mapped phase gate | open |
| R18 | Roadmap | Visual and legal refinement | Audit §8; current source where noted | `mapped issues` | 2/3 | Mapped phase gate | open |
| R19 | Roadmap | Prune dead template code | Audit §8; current source where noted | `mapped issues` | 3 | Mapped phase gate | open |
| R20 | Roadmap | SEO metadata | Audit §8; current source where noted | `mapped issues` | 3 | Mapped phase gate | open |
| R21 | Roadmap | Accessibility details | Audit §8; current source where noted | `mapped issues` | 3 | Mapped phase gate | open |
| R22 | Roadmap | Real-data impact display | Audit §8; current source where noted | `mapped issues` | 3 | Mapped phase gate | open |
| R23 | Roadmap | Tests CI license and env example | Audit §8; current source where noted | `mapped issues` | 3 | Mapped phase gate | open |

## New discrepancies since the audit

| ID | Severity | Evidence | Path | Phase | Acceptance test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| N-1 | Major | A later commit put eight fictional profiles into the public production asset tree, conflicting with the new fixtures-only-in-tests/staging rule | `public/adoption-demo.js`; `public/demo-pets/` | 1 | Production artifact contains no fictional adoption profiles; real empty/error state is useful | profiles removed and static browser checked; empty/error UX still open |
| N-2 | Minor | Later change persisted language and localized home pathways but not all legal/dynamic UI | `public/pawbangla.html` | 3 | Complete EN/BN journey across reloads and routes | partly fixed |

## Design and content findings

| ID | Severity | Evidence | Path | Phase | Acceptance test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| D-1 | Major | Audit observed low contrast on secondary copy and disabled controls | `public/premium.css`; `public/login.html` | 3 | Measured text/control contrast at required states | open; browser blocked |
| D-2 | Major | Audit observed dense header and Bangla overflow | `public/pawbangla.html`; `public/premium.css` | 3 | No overflow at 320, 360, 390, 768, 1024, 1440, 1920px in both languages | historical live; retest |
| D-3 | Minor | Audit described generic cards, mixed icon styles and repeated copy | `public/pawbangla.html`; `public/premium.css` | 3 | Consistent icon vocabulary and clear action hierarchy | partly changed since audit |
| D-4 | Major | Care and About are sparse; identity form lacks consistent layout | `public/pawbangla.html` | 3 | Content honesty and responsive form alignment | open |
| D-5 | Major | CSS/font tokens are duplicated across inline CSS, `premium.css`, `globals.css` and static pages | `public/pawbangla.html`; `public/premium.css`; `app/globals.css` | 3 | One documented token/font system without dead override layers | reproduced |
| D-6 | Major | “Clearly checked,” “near you,” care guides and hero adoption claims can exceed available evidence | `public/pawbangla.html`; `app/directory-data.ts` | 1 | Claims match source checks, location capability and actual content | open |
| D-7 | Minor | No real impact data, approved partners or owner identity details; audit advises against invented claims | `public/pawbangla.html`; `app/api/` | 3 | Metrics only from real records, dated and accessible; no fake endorsements | open; owner content needed |
| D-8 | Major | Privacy retention and safe in-person identity process need an owner-approved policy | `public/privacy.html`; `public/pawbangla.html` | 1/3 | Policy and user flow reviewed before asking for documents | needs owner decision |

## System inventory and limits

- Routes: home and named-space iframe pages, plus 32 API route modules in the local build. Adoption, community, SOS, account, likes, reports, identity and reviewer queues use D1. Firebase ID tokens are server-verified. Supabase holds private images through server routes. Resend is used for SOS/reviewer mail.
- D1 definitions are split across `db/schema.ts`, `drizzle/`, and runtime `CREATE/ALTER TABLE` in `app/api/_lib.ts`. `0001_community_posts.sql` is present but absent from the journal. Do not migrate production before a backup and compatibility plan.
- Existing server controls include same-origin checks, user/reviewer gates, no-sale text filter, image metadata stripping, identity-gated WhatsApp, and SOS coordinate rounding. Endpoint-level negative tests are still needed. Public SOS response currently spreads `photoKey`.
- All six deploy tarballs are tracked. Contents/history not scanned; no archive extracted. Secret-pattern scan returned only documentation filenames, not a comprehensive credential audit.
- Previous-turn live auth-config false and adoption 503 are historical to this baseline. Runtime bindings and secret values cannot be inferred from source. No production-ready claim is made.

## Baseline Phase 1 proposal (historical)

Confirm build root in Cloudflare dashboard; remove synthetic profiles from the production artifact; isolate preview auth; make loading/empty/error states distinct; clarify care and identity copy; add a deterministic test/CI base. Keep production deployment and push out of scope. Each completed row must record changed paths, commands/results, local/staging/production verification, residual risk and rollback notes.

## Phase 01 execution record (local repair branch)

**Scope completed in code:** CR-1, CR-3, CR-4 current-files cleanup, CMA-18, N-1 removal, and CI/test groundwork. Ten sibling API routes used `databaseRuntime()` instead of `runtime().db`; those changes were brought into `pawbangla-clean/app/api/`. The sibling's remaining differences were README, lock/workspace policy, favicon and Vite comment, not separate routes/data/migrations/assets. The 185 tracked sibling paths, six archives, obsolete import README, unused example API and public fictional adoption gallery were removed from this branch. Local untracked user directories and patch remain untouched. One root README and one app package/lockfile now describe the canonical source.

**Changed paths:** root `README.md`, `.gitignore`, `.github/workflows/quality.yml`; canonical `package.json`, `pnpm-lock.yaml`, `.node-version`, `.env.example`, `vite.config.ts`, `app/firebase-auth.ts`, ten API routes, `public/pawbangla.html`, `public/adoption-demo.js` removal and related photos, `scripts/`, `tests/`, `playwright.config.ts`, and the docs in this directory. No deployment configuration outside this branch was changed.

**Archive and secret evidence:** All six tracked tarballs formed three byte-identical pairs. Read-only tar scans reported 111, 113 and 149 members respectively, no unsafe paths, links, special entries, environment/key filenames or high-confidence credential patterns. No member was extracted or run. The redacted scanner checked 378 working-tree files and 258 reachable history blobs before cleanup, with zero matches; after cleanup in a fresh worktree it checked 186 files and 283 blobs, again zero matches. Binary and unknown token formats remain outside that scanner's guarantee. Historical blobs remain in Git; no history rewrite or rotation occurred. The owner should review any known credentials used when those archives were made. If an actual credential is found, revoke/rotate that type in its provider, update Cloudflare secrets, and then coordinate any history cleanup; do not treat a negative pattern scan as proof of no exposure.

**Fresh-worktree checks:** `npx pnpm@10.34.11 install --frozen-lockfile` passed with 642 packages in a detached worktree. `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run test` (5 tests), `npm.cmd run build`, and `npm.cmd run test:browser` (2 static Chromium smoke tests) passed. Node 22.16.0 ran the production build successfully. `git check-ignore` confirmed local `.env`, `dist/` and `*.tar.gz` paths are ignored. The local Windows `workerd` binary could not start, so API browser integration and D1 staging checks are **not** passed. Migration smoke applies two SQL files in memory but finds one unjournaled SQL file; it now exits nonzero to block CI until CR-2 is resolved.

**Known failing gate:** `pnpm audit --prod --audit-level high` reported 32 advisories: 4 low, 17 moderate, 8 high, 3 critical. High/critical findings include the pinned Next.js version and transitive packages. CI deliberately fails on high/critical advisories; compatible dependency fixes require a separate tested change. The new GitHub workflow has not run remotely because the branch was not pushed.

**Owner-only and rollback:** Confirm Cloudflare's repository, branch, root `/pawbangla-clean/`, commands, and deployed SHA before merge. Verify staging D1/Firebase/Supabase/Resend separately; no production credentials were used here. Choose a repository license before adding a LICENSE file. Before merge, abandoning `repair/phase-01` restores the previous tracked layout; after merge, revert its commits from Git history and verify the Cloudflare root before redeploying. No production DB/storage operations, emails, push, or deployment occurred. Suggested commit message for final documentation: `Document Phase 01 evidence and remaining release blockers`.

**Next phase:** resolve CR-2 schema truth on an isolated D1 copy, then address adoption/SOS/community loading and error states with API integration tests. Keep release blocked until the dependency advisory gate and owner-side configuration checks pass.

## Phase 01B foundation follow-up

**Scope and root causes:** CR-2 is an actual ledger/schema conflict: `0001_community_posts.sql` is unjournaled, while runtime DDL can already create that table; eleven runtime tables and four declared schema tables remain unreconciled, including conflicting `post_likes` constraints. CR-4 historical archives remain in reachable Git history despite removal from the active tree. The dependency gate exposed 8 high and 3 critical advisories from the Phase 01 lockfile. Production root and deployed SHA are still unconfirmed; the earlier owner screenshot is suggestive, not current dashboard evidence.

**Changes:** `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, preview Zod protocol, and removal of an unused Recharts chart component address the high/critical dependency paths. `DEPENDENCY_ADVISORIES.md` records every baseline advisory, path, patched version, reachability and remaining status. `tests/migration-scenarios.test.mjs` verifies fresh migration, runtime-created-table upgrade conflict, repeat behavior, indexes and row preservation with isolated in-memory SQLite. `MIGRATION_FORWARD_PLAN.md` records the production-safe sequence. Architecture and release-gate docs were updated. No schema file, migration journal, production D1 or remote deployment was changed.

**Dependency result:** Baseline production audit 4 low, 17 moderate, 8 high, 3 critical; updated lockfile audit 3 low, 5 moderate, 0 high, 0 critical. Remaining low/moderate advisories are visible in the report; the CI `--audit-level high` rule remains intact. A detached worktree at `f4227e5` completed `npx pnpm@10.34.11 install --frozen-lockfile` (612 packages), `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run test` (8/8), `npm.cmd run build`, `npm.cmd run test:browser` (2/2), and `pnpm audit --prod --audit-level high` (exit 0). Node was 26.15.1. GitHub CI has not run remotely.

**Migration result:** All three local SQLite scenarios pass. Fresh `0000`+`0001` succeeds; existing runtime-created `community_posts` makes `0001` fail without data loss; repeating `0001` fails without data loss. This is a deliberate failing CI migration-integrity gate pending a live schema/ledger inventory, backed-up isolated upgrade, and forward migration. Do not insert `0001` into the journal merely to turn the gate green.

**Security and owner tasks:** Current tracked application contains no deploy archives; `.env.local`, `dist/`, and tarballs are ignored. The redacted scanner checked 190 working files and 300 reachable history blobs, with zero known-pattern findings. Its limited coverage does not establish absence of historical exposure; owner review of credential categories used when the archives were made remains necessary. If any active credential is identified in history, revoke/rotate it in its provider and update Cloudflare secrets before coordinating Git-history cleanup. Owner must also confirm the live Cloudflare build root, branch, commands and deployed SHA, supply a safe schema inventory and backup/restore opportunity, and choose a license if desired. See `PHASE_01B_OWNER_ACTIONS.md`. No push, deployment, key rotation or production mutation occurred.

**Remaining verification:** Static Chromium smoke is distinct from API integration. `workerd` postinstall validation exited with Windows status 3221225781; a controlled `npm.cmd run start` attempt exited 1 with `write EOF` after starting local Wrangler. Thus no HTTP API integration was run. Protected endpoints, invalid bodies, backend failures and authenticated journeys remain unverified until a usable local runtime or isolated staging environment is available. `npm.cmd run test:migrations` ran 3/3 scenarios, then exited 1 on the unjournaled file as designed. Phase 02 is not started; production release remains blocked. Before merge, revert the local Phase 01B commits to roll back these code changes; after merge, revert from Git and verify the Cloudflare root and deployment SHA before redeployment.

## Phase 02 authentication and secure identity record

**Audit mapping:** CR-3's unsigned preview-header production path remains removed. M1 is code-ready for Firebase configuration but cannot be marked live-fixed without a staging or production Firebase journey. M5 is partially addressed by gating rehoming, photo, SOS and identity-check forms before input; draft preservation and adoption-inquiry design remain later work. M9 is partially addressed: signed-out and stale sessions cannot enable deletion, and the server requires authentication within five minutes; cross-service atomic deletion and Firebase account removal remain Phase 03/privacy work. Role separation, session limits, CSRF, R2, R11, R13, R17 and R23 have foundational fixes; the moderation audit log and all other Phase 04 work remain open.

**Root causes and changes:** The prior Worker cookie held a Firebase ID token without recent-auth information exposed to sensitive controls; privileged roles were assigned by email allowlists, login displayed raw client/config errors, and signed-out users could enable the red deletion button. `app/firebase-token.mjs` isolates the existing RS256/JWKS verification for signed-token tests and checks issuer, audience, expiry, issue/authentication times and verified email. `firebase-auth.ts` uses a `__Host-` cookie and clears the legacy name. `auth-policy.mjs` and `_lib.ts` require exact configured Firebase UIDs for reviewer/owner, with self-review blocks in adoption, community, legacy SOS and identity-check decisions. `origin-policy.mjs` is shared across mutation routes; reviewer-notification retries now enforce it. `api/me` requires recent authentication for deletion. Login, account setup and account controls now handle sign-in recovery, safe internal return paths, disabled unavailable controls, and sign-out without exposing raw Firebase errors. Protected forms are hidden until `/api/me` confirms a session. The separate Linux local Worker smoke job has synthetic bindings and no deploy permissions. See `AUTH_ARCHITECTURE.md` and `WORKER_AUTH_TESTING.md`.

**Fresh-worktree evidence:** On detached Windows worktree `F:/pb02`, pinned pnpm frozen install passed (612 packages; local `workerd` validator warning). At `7912ea5`, `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run test` (15/15), `npm.cmd run build`, `npm.cmd run test:browser` (7/7; five mocked authentication scenarios and two static smoke tests), and `pnpm audit --prod --audit-level high` (0 high, 0 critical; 3 low, 5 moderate) passed. `test:migrations` passed three isolated SQLite scenarios then failed on the known unjournaled `0001` migration. `test:worker-auth` could not start local Wrangler on Windows and is **blocked**, not a passing integration test. The Linux CI job is added but has not run remotely. The inspected mock-config desktop login and signed-out mobile account screenshots are in `docs/screenshots/`; they do not prove live auth.

**Security limits and owner actions:** Firebase project settings, Google/email providers, authorized domain, actual tokens, staging D1/storage/mail and privileged UIDs were unavailable; no production sign-in claim is made. The UID settings are deployment prerequisites because missing settings intentionally deny reviewer/owner access. The current one-hour ID-token cookie has no server-side revocation lookup, so logout clears this browser but cannot revoke a stolen copy immediately. Cross-user record mutation and actual Worker authorization need isolated staging integration. See `PHASE_02_OWNER_ACTIONS.md`. No production resources, secrets, users, mail, push, merge or deployment were changed.

**Git and rollback:** Work stays on local `repair/phase-01`; the owner's proposed eventual remote branch is `release/pawbangla-next`, separate from `main`. Revert the Phase 02 commits before deployment to roll back code. Before any later deployment, configure UIDs, verify staging, inspect the build root and deployed SHA, and keep the Phase 03 migration gate blocked until the forward plan is complete. Phase 03 was not started automatically.

## Phase 03 local database and integration record

**CR-2:** Local source now has eleven declared tables and three ordered SQL migrations. The previously unjournaled 0001 is recorded, while 0002 adds the nine formerly runtime-created tables and a legacy-safe unique likes index. Fresh and representative legacy SQLite tests pass, but a runtime-created community table absent from Cloudflare's own ledger still blocks automatic 0001 application. The read-only preflight detects this and older SOS columns or duplicate likes. Request-time DDL stays until production metadata, backup and rehearsed upgrade exist. Status: **local schema gate passed; production compatibility blocked**. See `MIGRATION_FORWARD_PLAN.md` and `DATABASE_SCHEMA.md`.

**CR-5:** `tests/recovery.test.mjs` exercises a disposable SQLite export and synthetic media copy and verifies restored IDs, owner, status, timestamp, hidden override and media hash. `RECOVERY_RUNBOOK.md` specifies D1/media backup, restricted storage, staging restore and rollback. Status: **local exercise only; production backups unverified**.

**API safety:** Directory database errors now return 503 instead of resurrecting bundled records that may be hidden. Public SOS response no longer includes `photoKey`; the image URL remains. The Linux Worker smoke script now initializes disposable D1, hides one listing, and checks directory/adoption/community/SOS contracts plus auth negatives. Windows workerd remains unable to start and remote CI has not run. Status: **code and isolated SQLite tested; real Worker/D1 integration pending**. No Firebase staging user or production service was used.

**Next gate:** Owner provides read-only live schema/ledger metadata and an access-controlled backup/restore rehearsal, then approves a specific migration plan. If authorized, push only to `release/pawbangla-next` for Linux CI; keep `main` and production deployment untouched. See `PHASE_03_OWNER_ACTIONS.md`. Phase 04 remains pending.

**Clean-checkout verification at `e8c5223` plus the final preflight test:** `npx pnpm@10.34.11 install --frozen-lockfile` passed in detached `F:/pb03` (612 packages; Windows workerd validator warned with status `3221225781`). `npm run lint`, `npm run typecheck`, `npm run test` (19/19), `npm run test:migrations` (6/6 plus eleven-table gate), `npm run build` with synthetic D1 values, and `npm run test:browser` (7/7) passed. `pnpm audit --prod --audit-level high` exited 0 with 3 low, 5 moderate, 0 high and 0 critical advisories. Redacted scan checked 209 files and 366 reachable blobs with zero pattern findings. The added preflight privacy test passed locally afterward (migration suite 7/7). `npm run test:worker-auth` failed before HTTP: Wrangler's local D1 migration reported `write EOF`, independently reproduced with `wrangler d1 migrations apply DB --local`. Linux CI and Firebase staging remain unrun. No remote push, deployment or production migration occurred.

## Phase 03V verification checkpoint

At start, `repair/phase-01` was `8ca5f21`, twelve commits ahead of remote `main` (`1b8a0ae`), with only the owner's untracked patch and `pawbangla/` folder. Remote `origin` is `https://github.com/MdIfteeRaiyan/pawbangla.git`; `release/pawbangla-next` was absent. GitHub Actions existed only on this repair branch and originally watched `main` and `repair/**`, so it would not run on the proposed release branch. The workflow now watches that exact branch and permits manual dispatch. It has no deploy command, no referenced secrets, read-only contents permission and a local synthetic D1 binding. The Worker smoke no longer inherits application credentials from the shell.

Local Linux options were unavailable: Docker command absent, no registered current-user WSL distribution, and `wsl.exe --list --quiet` did not complete before interruption. Windows workerd's prior `3221225781`/`write EOF` failure was not re-troubleshot. Browser access to the current Cloudflare dashboard was unavailable; the historical owner screenshot showed non-production builds enabled. A push remains blocked pending owner verification that the proposed branch cannot trigger a Cloudflare build or deployment. No real Worker HTTP, Firebase staging or production integration result is claimed. Phase 04 remains on hold.

The Phase 03V redacted scanner checked 213 tracked working files and 369 reachable history blobs with zero known-pattern findings. The tracked artifact-name check found only `.env.example`, which contains fake samples; no tracked deploy archive, local `.env`, key file, `dist/` or `node_modules/` path matched. `node --check scripts/worker-auth-smoke.mjs`, lint and all 20 unit tests passed locally. This pattern scan does not prove historical archives never contained an unknown credential type. The two untracked user items are not staged and are excluded from the proposed push.

## Authorized separate branch and Linux Worker gate

The owner confirmed Cloudflare preview-branch builds disabled, then authorized `release/pawbangla-next`. `main` remained at `1b8a0ae`; no production deploy or D1 command was run. The first Linux run exposed `D1_EXEC_ERROR: incomplete input` from multiline request-time `db.exec` schema creation. All four public D1 feeds returned 503. Compatibility DDL now executes complete fixed statements with `db.prepare(...).run()`; versioned migrations and SQL integrity checks remain unchanged.

At code commit `705f6a5`, [GitHub Actions run 53173953828](https://github.com/MdIfteeRaiyan/pawbangla/actions/runs/53173953828) passed both jobs. The quality job passed frozen install, redacted scan, lint, typecheck, 20 unit tests, migration integrity, production build, seven Chromium tests and dependency audit. The Linux Worker job passed real HTTP startup, fresh local D1 migration and fixture seeding, hidden directory exclusion, empty adoption/community/SOS response contracts, forged-header denial, anonymous protected-route denial, invalid Origin/token handling and sign-out cookie clearing. This is isolated Worker/D1 evidence, not Firebase staging or production verification. Legacy D1 upgrade and authenticated cross-user/reviewer journeys remain open. Phase 04 is not started.

## Phase 04 local safety checkpoint

New SOS submissions are pending human review. A conditional moderation path handles approve, reject, hide, restore and SOS resolve for adoption, community and Pet SOS; it records actor, target, old/new state, timestamp and a required reason. Ordinary reports no longer trigger automatic SOS takedown. Public SOS responses expose a broad division and approved pet information only; phones, exact pins, landmarks, freeform details and media keys stay private. Public image reads check approval and use no-store. New identity checks and SOS subscriber email enrollment are paused pending owner safeguarding and delivery policy. Account deletion now has a retryable processing tombstone, hides content before media cleanup, and reports the Firebase identity limitation. See `PHASE_04_SAFETY.md` for migration order and release gates.

Local tests: unit suite, migration suite, moderation SQL fixture and mocked provider failure/retry. [Linux CI run 53183162685](https://github.com/MdIfteeRaiyan/pawbangla/actions/runs/53183162685) passed both quality and real Worker/D1 jobs at `c331334`. Signed reviewer integration, real provider deletion verification, Firebase staging and production migration remain open; Phase 04 must not be marked production complete from local tests alone.

## Phase 05 native workflow checkpoint

The home, adoption, directory, SOS, community, care, about and paused identity-check routes now use the existing Next/Vinext router instead of an iframe. Native rehoming, SOS report and photo forms gate on account status before collecting input. Adoption detail links are shareable and the new detail API returns approved posts only, withholding WhatsApp unless the viewer has an existing verified identity check. New owner-scoped adoption and community status APIs join the existing SOS status API on `/my-posts`. Public feeds keep distinct loading, empty, filtered-empty and recoverable error states. See `phase-05-workflows.md` for route inventory and compatibility limits.

Local unit suite passed 22/22. The redacted scanner checked 240 current files and 429 reachable blobs with zero known-pattern findings. Windows local dependencies remain unavailable; Linux CI must verify lint, types, build, Chromium desktop/mobile tests and real Worker/D1 requests after the authorized release-branch push. Existing static login/account/reviewer/legal pages and the legacy HTML remain compatibility paths. Firebase staging, production configuration, bilingual static pages, adoption inquiry exchange and final homepage art direction are still release gates. The prior incidental generated `node_modules` change inside the owner's untracked `pawbangla/` folder was not repeated or cleaned.

[Linux CI run 53187442142](https://github.com/MdIfteeRaiyan/pawbangla/actions/runs/53187442142) passed both jobs at `c6524db`: frozen install, scan, lint, typecheck, unit and migration tests, production build, legacy static browser smoke, native desktop/mobile Worker browser smoke, dependency audit, and real local Worker/D1 smoke. Initial CI runs exposed synchronous effect state updates, a browser harness that served static files only, and non-navigating Vinext `Link` clicks; the latter currently uses reliable full-page anchors. These repairs were verified in the passing run. The new detail and owner-status APIs have unauthenticated/hidden-record Worker checks, but signed owner and Firebase staging journeys remain unverified. No production deployment or migration was performed.

## Phase 06 image provenance correction

The owner requires zero AI-generated images. The active public asset tree now has four locally stored real animal photographs with source and license recorded in `PHASE_06_DESIGN.md`. Generated editorial files and the older demo hero image were removed from current source, including CSS references. Example adoption cards remain explicitly unavailable and appear only after a successful empty API response. Earlier development commits retain generated bytes; a remote history rewrite is outside this repair branch's authorization. Linux CI visual review of the new photo crop is pending.

## Phase 06B homepage art direction checkpoint

The original full-bleed editorial hero and a rendered split-hero alternative were compared at desktop and mobile sizes. The split composition was selected for clearer copy, more intentional image framing and an action-first mobile order. The homepage now has a compact mission strip, distinct adoption, care, SOS and community sections, and a smaller footer. Four additional locally stored real photographs have source and license entries in `PHASE_06_DESIGN.md`; no AI images were added.

Three clearly marked fictional demonstration profiles appear on Home and six on Adoption. They never enter an API response or listing count, have no contact/details action, and remain separate below a genuine API error. Genuine approved posts appear first. The care selector carries its division query to `/find-care`, with counts only from the API and a retry on failure. Adoption error and retry spacing was corrected. Windows visual preview's D1-less 503 responses are a preview configuration limit; Linux CI subsequently verified real Worker/D1 behavior. The native browser job seeds one synthetic approved adoption in disposable D1 and distinguishes that real Worker feed from route-mocked empty/error screenshots. Production Firebase, storage and live deployment remain outside this phase.

[Linux CI run 53255819159](https://github.com/MdIfteeRaiyan/pawbangla/actions/runs/53255819159) passed both jobs at `370400c`. It passed frozen install, redacted scan (260 current files, 529 reachable blobs, zero known-pattern findings), lint, typecheck, 22 unit tests, migration checks (four SQL files, 13 tables, no unjournaled migration), build, 7 static browser tests, 12 native Worker browser tests, synthetic approved D1 fixture, real Worker/D1 auth smoke and dependency audit (zero high/critical; 3 low, 5 moderate). The visual artifact captures five normal-zoom widths in English and Bengali, including the approved synthetic listing and directory selection. The first CI attempt ran the Worker-only spec in the static suite; `370400c` corrected only that test routing. Production resources and `main` were not modified.
