# Phase 05 native workflow inventory

The canonical app is `pawbangla-clean`. These routes now render through the Next/Vinext shell, with real URLs, browser Back and refresh. The old `public/pawbangla.html` remains temporarily for static legacy links and rollback; it is no longer the default route renderer. The pinned Vinext client `Link` handler did not navigate in the built Worker browser test, so native routes currently use ordinary anchors. This gives a full page navigation; removing that extra reload requires a verified framework routing repair.

| Journey | Entry and result | API | State |
| --- | --- | --- | --- |
| Home | Choose adoption, care, SOS or community | none | Native |
| Adoption browsing | Search/filter approved posts, open `/adopt/[id]` | `GET /api/adoptions`, `GET /api/adoptions/[id]` | Native, zero posts shown honestly |
| Rehoming | Sign in, create account, wait 12 hours, complete prior identity check, submit for review | `GET /api/account`, `POST /api/adoptions` | Native gate; new identity checks remain paused |
| Directory | Search by service and area, filter division/category, call or open map/source | `GET /api/directory` | Native, 12 at a time |
| Pet SOS | Browse reviewed reports, report privately, reviewer approval | `GET/POST /api/cat-alerts` | Native; email alerts remain paused |
| Community | Browse approved photos, submit for review | `GET/POST /api/community` | Native |
| Safety report | Select reason, send private report | `POST /api/reports` | Native on cards |
| Account and reviewer | Existing dedicated static pages | Existing auth/reviewer APIs | Compatibility path; not yet native |
| Care | Honest preparation notice, clinic link | none | Native, no unreviewed medical guides |
| Identity check | Paused notice | none | Native, no document request |

Each public feed distinguishes loading, error with retry, true empty and results. Form routes check account state before showing fields. API errors remain visible and form data stays on the page after a failed submission.

## Visual readiness and remaining work

The native shell establishes a restrained green and cream palette, responsive navigation, readable Bengali text, visible focus, balanced cards and one primary action per page. The hero uses the existing local pet image. Full reference driven visual transformation, real consented animal photography, complete bilingual static account/legal pages, content translations from the API, owner submission history, adoption inquiry exchange, and real staging Firebase testing remain future gates. Do not treat these as launched features.

## Verification and rollback

Run the standard quality and Worker/D1 CI workflows on `release/pawbangla-next`. Native browser tests use synthetic mocked responses and no production credentials. The backend detail route is publicly readable only for approved posts and strips WhatsApp for unverified viewers. Revert the Phase 05 commit on the release branch to restore the prior iframe route renderer; the legacy HTML stays in source for that rollback. No production cutover is implied by this branch.
