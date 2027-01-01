# Release gates

Status is **blocked** until every applicable gate has local, staging, and production evidence. A successful build is not a release.

| Gate | Evidence required | Current status |
| --- | --- | --- |
| Source and deploy root | Confirm Cloudflare Build root, branch, commands, latest deployed SHA; one canonical source and archive inventory | Local source consolidated; production cutover blocked on dashboard confirmation |
| Reproducible build | Clean lockfile install on supported Node, lint, typecheck, test, production build, CI on each PR | Phase 01B fresh-worktree frozen install, lint, typecheck, 8 unit tests, build and 2 static browser tests passed; GitHub CI not yet run |
| Auth and authorization | Synthetic staging signup/login/logout/reset, verified-email rule, forged-header rejection, reviewer and ordinary-user negative tests | Phase 02 signed-token unit and mocked browser checks pass locally; actual Firebase staging journey, Linux Worker CI and UID settings remain blocked/unverified |
| D1 and media | Versioned schema, migration rehearsal, private bucket upload/read/delete, backup/restore rehearsal | Blocked: fresh SQLite scenario tests pass, but `0001` is unjournaled and incompatible with a runtime-created table; live D1 inventory and restore rehearsal absent. See `MIGRATION_FORWARD_PLAN.md` |
| Adoption and community | Free rehoming, consent, moderation, safe contact gating, accurate loading/empty/error states, real content only | Synthetic gallery removed locally; workflow and integration tests remain blocked |
| SOS safety | Immediate publish, area-level location, internal-key removal, direct reviewer hide/restore, bounded email, unsubscribe | Blocked: response/key and operational checks |
| Directory | Deduplicated records, source labels, valid individual call links, filters and error handling | Blocked: data quality review pending |
| Bangla and accessibility | Complete EN/BN, persistence, 320–1920px, keyboard/screen reader, focus, contrast, reduced motion | Static Chromium smoke passed language persistence; full responsive/accessibility pass remains blocked |
| Dependency advisories | No unresolved high/critical production dependency advisories without a documented compatibility decision | Phase 01B fresh-worktree audit passed the unchanged high threshold: 0 high and 0 critical (from 8 and 3); 3 low and 5 moderate remain. Local install/build/browser passed; remote CI evidence pending. See `DEPENDENCY_ADVISORIES.md` |
| Legal and trust | Named owner/controller, approved retention policy, safe identity-check process, accurate claims | Needs owner policy |
| Operations | Health/alerting, backup, rollback, limits, cost monitoring, custom domain and email DNS where approved | Needs owner access and decisions |

## Baseline commands

In a detached fresh worktree, `npx pnpm@10.34.11 install --frozen-lockfile`, `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run test`, `npm.cmd run build`, and `npm.cmd run test:browser` passed. `npx node@22.16.0 scripts/run-framework.mjs build` also passed. The migration smoke applies two SQL files in memory but finds one unjournaled migration; it now exits nonzero so CI reports the unresolved schema drift. Browser smoke serves static public files only; the local Windows `workerd` binary did not start. The CI dependency audit also remains a failing release gate pending compatible fixes.

## Phase quality record template

Phase 01B evidence: a detached worktree on Node 26.15.1 passed frozen pnpm 10.34.11 install, lint, typecheck, 8 unit tests, production build, 2 static Chromium tests, and `pnpm audit --prod --audit-level high`. `test:migrations` intentionally fails after 3 passing SQLite scenarios because `0001_community_posts.sql` is unjournaled. Local Wrangler start failed with `write EOF` after the Windows `workerd` binary could not validate, so API integration is unverified. No remote CI, staging or production evidence is claimed.

For each phase, add the issue IDs, changed paths, test commands and results, negative cases, migration/ops steps, local/staging/production status, residual risks, screenshots where relevant, rollback notes, and a suggested commit message to `REPAIR_TRACKER.md`. Do not mark a gate passed from screenshots alone or a mocked production integration. Do not deploy, push to `main`, delete production data, rotate credentials, or send real alerts as part of this baseline.
