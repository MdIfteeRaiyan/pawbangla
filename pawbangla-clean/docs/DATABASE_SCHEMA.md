# Database schema inventory

`drizzle/0000` through `0002` are the versioned SQL source for a fresh D1 database. `db/schema.ts` mirrors the eleven tables for typed development. The current request handlers still contain compatibility DDL until the existing Cloudflare database and its migration ledger are inspected and upgraded. There are no application-level foreign keys in these migrations; ownership and target references are checked in route code. Adding foreign keys to legacy data requires a separate orphan audit.

| Table | Key and purpose | Important fields, indexes and relationships | Routes |
| --- | --- | --- | --- |
| `adoptions` | text `id` PK; pet rehoming posts | `owner_id`, photo key/type, pending/approved status, review and creation times; status/owner indexes; deletion handled by owner/admin routes | adoptions, images, admin review, account |
| `community_posts` | text `id` PK; gallery posts | `owner_id`, photo key/type, status/review times; status index | community, images, admin review, account |
| `post_likes` | composite `(target_type,target_id,user_id)` PK; one like per user/content | target type restricted to adoption/community in SQL; unique and target indexes; targets are logical references | likes, account |
| `pawbangla_accounts` | `user_id` PK; member profile | email, display name, division, timestamps; created index; Firebase UID is owner key | account, me, submissions |
| `cat_alerts` | text `id` PK; lost/found/injured SOS | `owner_id`, species, location/rounded public coordinates, contact, optional photo, status/resolved/review times; status index | cat-alerts, images, admin review, account |
| `cat_alert_subscribers` | `owner_id` PK; opt-in SOS email | email, subscription time, nullable unsubscribe token; Firebase UID owner | cat-alerts/subscribe, account |
| `cat_alert_email_queue` | composite `(alert_id,recipient)` PK; delivery retries | status, attempts, creation/sent times, last error; logical alert reference | cat-alerts mail |
| `user_reports` | text `id` PK; safety complaints | reporter, target type/id/label, status, reviewer, resolution, timestamps; status/target/reporter indexes | reports, admin reports, account |
| `directory_listing_overrides` | `listing_id` PK; changes to bundled directory records | source and Maps URLs, phone/location/service, check/verification status, `active` (0 hides a listing), reviewer/timestamp; active index | directory, admin directory |
| `identity_checks` | `user_id` PK; identity review | full name/email, pending/verified/rejected status, reviewer and timestamps; status index | identity-check, admin identity, adoption contact |
| `reviewer_notification_queue` | text `id` PK; reviewer mail | unique event/item/recipient, status/attempts/times/error; status index | reviewer mail |

Defaults and exact SQL constraints are in the versioned migration files. `post_likes` uniqueness is enforced by both a composite primary key on fresh databases and `post_likes_unique_idx` on legacy databases; duplicate legacy rows stop the upgrade. Legacy SOS deployments may lack `species`, `unsubscribe_token` and `last_error`. The preflight detects these rather than guessing or altering production.
