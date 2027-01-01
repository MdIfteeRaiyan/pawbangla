# Phase 03 owner actions

1. Provide a read-only production D1 schema and `d1_migrations` inventory, including table/index SQL, the listed `PRAGMA` checks and duplicate-like group count in `MIGRATION_FORWARD_PLAN.md`. Do not share user rows or credential values.
2. Confirm the current production deployment SHA and D1 binding. The owner confirmed repository, production branch, build root and commands on 1 January 2027; preview-branch builds are disabled.
3. Arrange access-controlled D1 and private media backup plus a staging restore rehearsal, with retention and rollback operators recorded. No production recovery is verified yet.
4. Decide how any actual duplicate likes or incompatible legacy tables should be handled after the schema inventory. Approve a separate production migration window only after the exact forward SQL and restore have been rehearsed.
5. **Completed:** The owner verified preview-branch builds disabled and explicitly authorized the separate-branch push. `release/pawbangla-next` was created without modifying `main`; GitHub Actions has read-only permissions and no deploy step. The isolated Linux Worker/D1 smoke passed at code commit `705f6a5` ([run](https://github.com/MdIfteeRaiyan/pawbangla/actions/runs/53173953828)). Firebase staging journeys and production data remain separate release gates.
