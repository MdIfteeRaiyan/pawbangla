# Release gates

Status is **blocked** until every applicable gate has local, staging, and production evidence. A successful build is not a release.

| Gate | Evidence required | Current status |
| --- | --- | --- |
| Source and deploy root | Confirm Cloudflare Build root, branch, commands, latest deployed SHA; one canonical source and archive inventory | Blocked: dashboard unavailable, trees differ |
| Reproducible build | Clean lockfile install on supported Node, lint, typecheck, test, production build, CI on each PR | Partial: existing-dependency lint/typecheck/build pass; no test/CI/clean install |
| Auth and authorization | Synthetic staging signup/login/logout/reset, verified-email rule, forged-header rejection, reviewer and ordinary-user negative tests | Blocked: staging/config absent |
| D1 and media | Versioned schema, migration rehearsal, private bucket upload/read/delete, backup/restore rehearsal | Blocked: runtime DDL and no isolated DB |
| Adoption and community | Free rehoming, consent, moderation, safe contact gating, accurate loading/empty/error states, real content only | Blocked: synthetic public gallery and no integration tests |
| SOS safety | Immediate publish, area-level location, internal-key removal, direct reviewer hide/restore, bounded email, unsubscribe | Blocked: response/key and operational checks |
| Directory | Deduplicated records, source labels, valid individual call links, filters and error handling | Blocked: data quality review pending |
| Bangla and accessibility | Complete EN/BN, persistence, 320–1920px, keyboard/screen reader, focus, contrast, reduced motion | Blocked: partial translation and browser unavailable |
| Legal and trust | Named owner/controller, approved retention policy, safe identity-check process, accurate claims | Needs owner policy |
| Operations | Health/alerting, backup, rollback, limits, cost monitoring, custom domain and email DNS where approved | Needs owner access and decisions |

## Baseline commands

Run inside `pawbangla-clean/` on Windows: `node --check public/adoption-demo.js`, `node_modules/.bin/tsc.cmd --noEmit`, `npm.cmd run lint`, `npm.cmd run build`. These passed at `1b8a0ae` using the existing dependency junction. `pnpm` and a clean install were unavailable; this does not prove a fresh checkout builds. No test script exists.

## Phase quality record template

For each phase, add the issue IDs, changed paths, test commands and results, negative cases, migration/ops steps, local/staging/production status, residual risks, screenshots where relevant, rollback notes, and a suggested commit message to `REPAIR_TRACKER.md`. Do not mark a gate passed from screenshots alone or a mocked production integration. Do not deploy, push to `main`, delete production data, rotate credentials, or send real alerts as part of this baseline.
