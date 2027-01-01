# Phase 03 owner actions

1. Provide a read-only production D1 schema and `d1_migrations` inventory, including table/index SQL, the listed `PRAGMA` checks and duplicate-like group count in `MIGRATION_FORWARD_PLAN.md`. Do not share user rows or credential values.
2. Confirm Cloudflare build root, production branch, deployed SHA and D1 binding. The prior dashboard screenshot is historical evidence only.
3. Arrange access-controlled D1 and private media backup plus a staging restore rehearsal, with retention and rollback operators recorded. No production recovery is verified yet.
4. Decide how any actual duplicate likes or incompatible legacy tables should be handled after the schema inventory. Approve a separate production migration window only after the exact forward SQL and restore have been rehearsed.
5. To run the prepared Linux Worker/D1 smoke without touching `main`, authorize only this proposed separate-branch push after reviewing the local commit: `git push -u origin repair/phase-01:release/pawbangla-next`. The workflow has read-only GitHub permissions and no deploy step. This command has **not** been run. Firebase staging journeys and production configuration remain separate Phase 02 gates.
