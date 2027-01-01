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

## Journey details and known limits

| Journey | Entry, auth and destination | Loading, error and mobile/Bengali status | Remaining defect or release gate |
| --- | --- | --- | --- |
| Home and navigation | `/` is public; header links to native sections | Responsive menu and translated shell; no data fetch except session display | Current composition is a functional placeholder for the mandatory Phase 06 redesign |
| Adoption and details | `/adopt` and `/adopt/[id]` are public; approved D1 posts only; inquiry contact requires prior identity verification | Loading, empty, filtered empty, error with retry; card layout collapses on mobile; shell text translated | Live adoption content may be empty; user content and legacy/static pages are not fully translated; new identity checks paused |
| Rehoming | `/rehome`; sign-in and account setup required before entry, 12-hour delay and prior verified identity required | Gate before lengthy form; server validation errors stay visible; duplicate submit button disabled | No new identity checks; no safe inquiry exchange or editable owner post yet |
| Clinics and shops | `/find-care` public; sourced bundled records merged with D1 overrides; call/Maps/source are outbound | Loading, error with retry, no matches, result count and mobile cards; UI labels translated | Data values remain English; duplicate phone and provider records require owner review; no verified opening hours or distance |
| SOS | `/help` public, `/report-cat` account required, `/my-posts` shows owner review status | Loading/error/empty states and responsive cards; private phone is absent from public feed | Human review required; subscriber email paused; no guaranteed emergency response |
| Community | `/community` public, `/share-photo` account required, `/my-posts` status | Loading/error/empty states and mobile cards | Only approved photos public; no owner edit/delete UI yet |
| Care | `/care` public | Honest bilingual preparation notice | Reviewed medical guides unavailable |
| Account, auth, reviewer | Existing `/login.html`, `/account-setup.html`, `/account.html`, `/review.html` | Existing static flows preserved; browser auth suite covers them | Firebase staging credentials and live sign-in unverified; static interfaces remain English/partially bilingual |
| Privacy and terms | Existing `/privacy.html` and `/terms.html` public | Static content preserved | Full Bengali legal translation and retention decisions pending |

The original audit supplied the reported defects; only the CI browser and Worker outcomes below are newly verified. Directory duplicate and phone collision candidates are retained pending manual source checks. Public user content is not machine translated, so Bengali completeness is still open.

Each public feed distinguishes loading, error with retry, true empty and results. Form routes check account state before showing fields. API errors remain visible and form data stays on the page after a failed submission.

## Visual readiness and remaining work

The native shell establishes a restrained green and cream palette, responsive navigation, readable Bengali text, visible focus, balanced cards and one primary action per page. The hero uses the existing local pet image. Full reference driven visual transformation, real consented animal photography, complete bilingual static account/legal pages, content translations from the API, owner submission history, adoption inquiry exchange, and real staging Firebase testing remain future gates. Do not treat these as launched features.

## Verification and rollback

Run the standard quality and Worker/D1 CI workflows on `release/pawbangla-next`. Native browser tests use synthetic mocked responses and no production credentials. The backend detail route is publicly readable only for approved posts and strips WhatsApp for unverified viewers. Revert the Phase 05 commit on the release branch to restore the prior iframe route renderer; the legacy HTML stays in source for that rollback. No production cutover is implied by this branch.

At `c6524db`, [Linux CI run 53187442142](https://github.com/MdIfteeRaiyan/pawbangla/actions/runs/53187442142) passed both jobs: frozen install, redacted scan, lint, typecheck, unit/migration tests, production build, legacy and native Chromium tests, dependency audit, actual local Worker startup and isolated D1 API smoke. Browser feed responses are mocked; the separate Worker job uses a synthetic D1 database. Firebase staging remains untested.
