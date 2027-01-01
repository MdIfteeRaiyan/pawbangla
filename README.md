# PawBangla

PawBangla is a Bangladesh-first pet welfare project: free rehoming, clinic and shop discovery, Pet SOS, community photos, and care information. Animal sales are prohibited. Read [release gates](pawbangla-clean/docs/RELEASE_GATES.md) before calling a build ready for public use.

## Source of truth

The only tracked app source is [`pawbangla-clean/`](pawbangla-clean/). The former `pawbangla/` tree was retired on the repair branch after comparing all tracked paths and migrating its database-only route behavior. Its history remains recoverable in Git. Local untracked folders inside the retired path were left untouched.

An earlier owner screenshot of Cloudflare Workers Builds showed production branch `main`, root `/pawbangla-clean/`, build `pnpm run build`, and deploy `pnpm run deploy:cloudflare`. **The current dashboard setting and production cutover are not verified.** Before merging or deploying, the owner must confirm repository, branch, root, build/deploy commands, and latest deployment SHA in Workers & Pages → Worker → Settings → Builds. Do not change that root to the repository root without a separate reviewed migration.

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

## Cloudflare configuration

The only supported build/deploy commands in Workers Builds are run from `/pawbangla-clean/`: `pnpm run build` and `pnpm run deploy:cloudflare`. `deploy:cloudflare` keeps dashboard variables. No CI pull-request workflow deploys. The generated Worker binds D1 as `DB`; the build requires `PAWBANGLA_D1_DATABASE_ID` in CI/Workers Builds and rejects preview-header authentication. A local fake UUID is suitable only for compile tests; the actual production binding must use the owner's D1 resource.

See [`pawbangla-clean/.env.example`](pawbangla-clean/.env.example) for names and deliberately fake placeholders. Set the Firebase web config (`PAWBANGLA_FIREBASE_API_KEY`, `AUTH_DOMAIN`, `PROJECT_ID`, `APP_ID`) for sign-in, and add the deployed hostname to Firebase authorized domains. The Firebase web values are public identifiers; the Worker still verifies ID tokens server-side. Use separate staging and production Firebase projects.

Set `PAWBANGLA_SUPABASE_URL` and a **private** `PAWBANGLA_SUPABASE_STORAGE_BUCKET`; set `PAWBANGLA_SUPABASE_SECRET_KEY` only as a server secret. Set `PAWBANGLA_RESEND_API_KEY` only as a server secret, with a verified `PAWBANGLA_FROM_EMAIL`. Set `PAWBANGLA_OWNER_EMAIL` and `PAWBANGLA_REVIEWER_EMAILS` to owner-approved addresses. The Worker fails closed for missing Firebase auth, D1, or storage as required by each route; email delivery must not be claimed active until configured and tested. Never put secret keys in Git, browser code, or a public variable.

Schema truth and backups are still repair work. Do not apply migrations to production until the [repair tracker](pawbangla-clean/docs/REPAIR_TRACKER.md) and [architecture decisions](pawbangla-clean/docs/ARCHITECTURE_DECISIONS.md) record a tested compatibility, export, restore, and rollback plan. Use [`production-readiness-setup.md`](pawbangla-clean/docs/production-readiness-setup.md) for the remaining owner-side checks.

## Licensing

No repository license has been chosen by the owner. This project does not currently grant a general reuse license. Dependency and image licenses remain their own; the owner should select a repository license before adding a `LICENSE` file.
