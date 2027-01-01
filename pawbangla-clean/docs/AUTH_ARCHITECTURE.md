# Phase 02 authentication and authorization

## Flow map

1. `/login.html` loads public Firebase web configuration from `/api/auth/config`. Missing configuration disables sign-in with a user-facing temporary-unavailability message. The client uses Google or email/password Firebase Authentication; new email accounts must verify the address. Password reset is handled by Firebase. The client never sends a password to PawBangla.
2. After Firebase sign-in, the client refreshes its ID token and posts it to `/api/auth/session` from the same origin. The Worker verifies the Firebase RS256 signature against Google's signing keys and checks the project audience, issuer, subject, expiration, issued/authentication times, and verified email. Missing project configuration fails closed.
3. The Worker stores that ID token in a `Secure`, `HttpOnly`, `SameSite=Lax`, path `/`, `__Host-` cookie with at most one hour of browser lifetime. It clears the former cookie name on sign-in and sign-out. Every protected route verifies the token again. Unsigned `oai-authenticated-user-*` headers and client display controls grant no access.
4. Ordinary users are identified by the verified Firebase UID. Reviewer and owner grants require an exact UID in `PAWBANGLA_REVIEWER_UIDS` or `PAWBANGLA_OWNER_UID`. The email settings are notification destinations only. Missing UID settings grant no privileged access. The server blocks reviewers from handling their own adoption, community, legacy SOS, or identity-check records.
5. State-changing routes require an exact same-origin `Origin` header. The login return path is restricted to known internal pages. Account setup refreshes an expired Worker cookie from the Firebase client session where possible; otherwise it sends the user back to sign-in.
6. `/api/me` exposes only whether the current session is authenticated, its email, and whether authentication occurred within five minutes. Deletion requires that recent authentication on the server. The account control stays disabled while signed out or stale and sends the user through explicit sign-in again.

## Guarantees and limits

- A Firebase token must be signed by a currently trusted Firebase key and belong to the configured project. Production token behavior still needs a synthetic staging journey with the actual Firebase project settings.
- The Worker uses a short-lived Firebase ID token as its session, without a Firebase Admin revocation lookup. Signing out clears this browser's cookie, but it cannot immediately revoke a stolen copy of an otherwise valid token. An admin-backed revocation strategy and session/device management require later infrastructure and staging tests.
- The current `/api/me` deletion removes PawBangla service records and media best-effort; it does not delete the Firebase Authentication account or already-sent email, and it is not cross-service atomic. Phase 03 must reconcile schema and deletion consistency before public release. No success is claimed on partial failure.
- Role changes in environment settings are checked per request, but a signed token remains usable for ordinary access until expiration. Never put UID allowlists in public client config.
- The user interfaces currently use static HTML inside the legacy iframe architecture. Complete bilingual UI, native routes, draft preservation, and the full moderation audit log belong to later phases.

## Safe staging setup

Use a **separate Firebase project**, staging D1 database and non-production storage/mail. Enable Google and email/password sign-in in Firebase Authentication. Add the staging Worker host to Firebase authorized domains. Put the public Firebase web identifiers and server-only settings named in `.env.example` into staging bindings; never commit real values. Record the Firebase UIDs of designated reviewers and owner in server-only settings. Do not infer roles from email addresses. Create synthetic test users, verify email, and test sign-in, refresh, sign-out, role denial, reauthentication and account deletion only against isolated fixtures. Do not point staging tests at production D1, media or email recipients.

## Git and release boundary

Development remains on local `repair/phase-01`. The owner's proposed eventual remote branch is `release/pawbangla-next`, separate from production `main`. No push, merge, production branch change or deployment is authorized in this phase. Phase 01B's migration gate remains blocked.
