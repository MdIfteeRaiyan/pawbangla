# Phase 04 safety checkpoint

Branch: `repair/phase-01`, intended remote `release/pawbangla-next`. This is code and isolated test work. It does not migrate production D1, deploy, or change `main`.

## Behavior

- New Pet SOS reports enter `pending`; only a reviewer can approve them. The report endpoint no longer sends subscriber mail. Approved, unresolved reports appear in the public feed; hidden, rejected, resolved and pending reports do not. Reviewer hide/restore/resolve/reject actions require a reason and use a conditional transition plus a minimal `moderation_events` row. The owner can resolve an approved alert. Reporter phone, submitted landmark, full location, coordinates, freeform details and media key stay out of the public response; the public area is the account division, or Bangladesh when absent. Public media routes check approval before accessing storage and serve `private, no-store`.
- Reviewer actions for adoption and community use the same conditional audit path. Rejection retains private records and images; reviewer media access remains restricted. Ordinary reports no longer auto-hide an SOS after three reports. Reviewer report takedown checks the reporter and content owner against the reviewer UID and requires a reason.
- New document checks and SOS email subscriptions are paused. Existing verified status remains; no verification is granted automatically. Existing subscriptions may be removed. Reviewer notices are separate from subscriber delivery.
- Account deletion keeps recent sign-in, creates a `processing` tombstone, immediately hides owned public posts, removes private media, then deletes D1 records in one batch and marks the tombstone `completed`. Authenticated ordinary routes reject accounts with either tombstone status. A failed storage operation leaves `processing` and is retryable. Responses explicitly say Firebase Authentication identity remains. Provider-account deletion and retention of minimal moderation evidence need owner policy and a provider-capable workflow.

## Migration and cutover

`0003_moderation_events.sql` adds `moderation_events` and `account_deletions`; the Drizzle schema and journal match it. Apply only after a production D1 backup, migration preflight and staging rehearsal under the existing forward plan. The new `requireUser` check reads `account_deletions`, so deploying code before migration would block signed-in routes. Roll back the Worker release if verification fails; keep the forward migration and data intact. Do not run an untested down migration against production.

Before enabling identity checks, the owner must publish a named reviewer, safe venue and safeguarding process. Before enabling SOS subscriber email, implement area matching, bounded durable delivery, unsubscribe checking and retry limits. Do not treat a saved subscription or approved post as evidence of email delivery. Before calling account deletion complete, implement Firebase identity deletion with recent reauthentication and verify the provider outcome. Existing public image caches may remain until their previous max-age expires after cutover.

## Verification boundary

Local SQL and unit tests cover conditional transitions, stale requests, migration shape, the existing auth policy, and a mocked storage failure followed by a successful deletion retry. [Linux CI run 53183162685](https://github.com/MdIfteeRaiyan/pawbangla/actions/runs/53183162685) passed both quality and real Worker jobs at `c331334`: frozen install, redacted scan, lint, typecheck, 21 tests, migration checks, production build, Chromium regression and dependency audit. The Worker used disposable D1 to check public SOS field exclusion, pending/hidden exclusion, protected-route denial and hidden-media 404. Authenticated reviewer flows, real Supabase provider behavior and Firebase staging sign-in remain unverified until an isolated signed-token staging environment is available. No synthetic profile is included in genuine adoption data.
