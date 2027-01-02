# PawBangla

PawBangla is a Bangladesh-first pet welfare project: free rehoming, clinic and shop discovery, Pet SOS, community photos, and care information. Animal sales are prohibited. Read [release gates](pawbangla-clean/docs/RELEASE_GATES.md) before calling a build ready for public use.

## Source of truth

The only tracked app source is [`pawbangla-clean/`](pawbangla-clean/). The former `pawbangla/` tree was retired on the repair branch after comparing all tracked paths and migrating its database-only route behavior. Its history remains recoverable in Git. Local untracked folders inside the retired path were left untouched.

The owner confirmed the Cloudflare Workers Builds settings on 1 January 2027: repository `MdIfteeRaiyan/pawbangla`, production branch `main`, preview-branch builds disabled, root `/pawbangla-clean/`, build `pnpm run build`, and deploy `pnpm run deploy:cloudflare`. The production deployment SHA and database state have not been verified. Do not change the root or deploy this repair branch without a separate reviewed cutover.

## Local checks

Use Node 22.16.0 (`pawbangla-clean/.node-version`) and pnpm 10.34.11 (`packageManager`). From `pawbangla-clean/`:

```sh
pnpm install --frozen-lockfile
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run test:migrations
pnpm run build
pnpm exec playwright install chromium
pnpm run test:browser
```

The automated browser suite uses local development only. It does not use a production account, database, bucket, or email provider. Production and staging secrets must never be copied into test configuration.

For a **visual-only Windows preview** when the local Worker exits before HTTP readiness, run `npm run preview:local` from `pawbangla-clean/` and open `http://127.0.0.1:5173/`. This uses Next with an empty local Cloudflare binding. The homepage and static assets render, while D1-backed API routes correctly report that data is unavailable. Use Linux Worker CI for connected workflow testing. Stop the preview with Ctrl+C.

## Cloudflare configuration

The only supported build/deploy commands in Workers Builds are run from `/pawbangla-clean/`: `pnpm run build` and `pnpm run deploy:cloudflare`. `deploy:cloudflare` keeps dashboard variables. No CI pull-request workflow deploys. The generated Worker binds D1 as `DB`; the build requires `PAWBANGLA_D1_DATABASE_ID` in CI/Workers Builds and rejects preview-header authentication. A local fake UUID is suitable only for compile tests; the actual production binding must use the owner's D1 resource.

See [`pawbangla-clean/.env.example`](pawbangla-clean/.env.example) for names and deliberately fake placeholders. Set the Firebase web config (`PAWBANGLA_FIREBASE_API_KEY`, `AUTH_DOMAIN`, `PROJECT_ID`, `APP_ID`) for sign-in, and add the deployed hostname to Firebase authorized domains. The Firebase web values are public identifiers; the Worker still verifies ID tokens server-side. Use separate staging and production Firebase projects.

Set `PAWBANGLA_SUPABASE_URL` and a **private** `PAWBANGLA_SUPABASE_STORAGE_BUCKET`; set `PAWBANGLA_SUPABASE_SECRET_KEY` only as a server secret. Set `PAWBANGLA_RESEND_API_KEY` only as a server secret, with a verified `PAWBANGLA_FROM_EMAIL`. Set `PAWBANGLA_OWNER_EMAIL` and `PAWBANGLA_REVIEWER_EMAILS` to owner-approved addresses. The Worker fails closed for missing Firebase auth, D1, or storage as required by each route; email delivery must not be claimed active until configured and tested. Never put secret keys in Git, browser code, or a public variable.

Schema truth and backups are still repair work. Do not apply migrations to production until the [repair tracker](pawbangla-clean/docs/REPAIR_TRACKER.md) and [architecture decisions](pawbangla-clean/docs/ARCHITECTURE_DECISIONS.md) record a tested compatibility, export, restore, and rollback plan. Use [`production-readiness-setup.md`](pawbangla-clean/docs/production-readiness-setup.md) for the remaining owner-side checks.

## Licensing

No repository license has been chosen by the owner. This project does not currently grant a general reuse license. Dependency and image licenses remain their own; the owner should select a repository license before adding a `LICENSE` file.
