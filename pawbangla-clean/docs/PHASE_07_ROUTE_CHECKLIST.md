# Phase 07 route audit and implementation checklist

All routes below are assessed against the accepted Phase 06B homepage. Public content remains accessible without an account. API and moderation rules stay server enforced.

| Route | Baseline and dependencies | Phase 07 action |
| --- | --- | --- |
| `/adopt` | Native feed, search, species/sort, six separate examples; old boxed cards; GET `/api/adoptions` | Editorial real listing grid, better result hierarchy and compact separate examples; preserve loading/empty/error and filters. |
| `/adopt/[id]` | Native GET `/api/adoptions/[id]`; single large image; verified-contact gate | Image-led detail, accurate metadata, clear availability and safe next action. No invented care or medical facts. |
| `/rehome` | Native gate before form; POST `/api/adoptions`; no process context | Short process explanation, grouped form, visible review status and next action; retain eligibility and consent. |
| `/find-care` | Native GET `/api/directory`; search/division/category, 12 at a time, source/call/maps/report | Scan-friendly list, valid call/map links, explicit source status, filters and count; retain hidden-record exclusion in API. |
| `/help`, `/report-cat` | Native GET/POST `/api/cat-alerts`; reviewed publication, private contact | Clear public safety guidance, reviewed report list and calm reporting form; preserve privacy. |
| `/community`, `/share-photo` | Native GET/POST `/api/community`; approved gallery and gated photo submission | Image-led gallery and honest empty invitation, simple permission-led form. |
| `/care` | Native honest placeholder, no reviewed guides | Readable educational navigation and safe general information only; qualified medical guides remain pending. |
| `/about`, `/verify-adopter` | Native sparse copy; identity submissions paused | Clear project scope, actual safeguards and paused identity process. |
| `/my-posts` | Native three owner feeds; statuses and errors | Better submission status overview and useful related actions. |
| `/login.html` | Static Firebase client, Google/email/signup/reset/verification and safe return | Preserve auth implementation while moving UI into native shell; verify redirect and disabled configuration states. |
| `/account-setup.html`, `/account.html` | Static profile creation, sign-out, recent-auth deletion | Native profile and account controls; preserve deletion tombstone and Firebase identity limitation. |
| `/review.html` | Static authorized five-queue reviewer tool | Retain functional moderation and private routes; align restrained typography and spacing, then migrate where safe. |
| `/privacy.html`, `/terms.html` | Static owner policy text, English only | Native readable bilingual presentation of the existing policy without changing legal commitments. |

Common fixes: bilingual labels and feedback, normal zoom at five widths, focus/overflow checks, links between journeys, and honest loading/error states. Legacy `.html` aliases can remain during the cutover, but navigation should lead to native routes once those routes are verified. Firebase staging and owner policy approval remain release gates.

## Implemented in this branch

| Route group | Result | Evidence and limit |
| --- | --- | --- |
| Adoption, detail, rehome | Native editorial grid and split detail, responsive one/two/many genuine listings, separate six-photo demonstration gallery, eligibility-first grouped form and owner-status next action | Browser fixtures confirm separation and direct detail navigation. Fictional examples have no inquiry action. Real Firebase contact flow remains staging-only. |
| Directory | Practical scan layout, search/division/category, count, 12-at-a-time reveal, normalized `tel:` actions, HTTPS source/map links | Synthetic browser filter and phone checks; real D1 hidden-record exclusion remains in the existing Worker suite. Ambiguous records are documented in `PHASE_07_DIRECTORY_REVIEW.md` for source checking. |
| SOS, community, own submissions | Calm reviewed-state presentation, urgent clinic link, protected forms, honest empty/error feedback, localized owner statuses | Worker API safeguards were retained. No fabricated community activity or rescue claim. |
| Care, about, identity | Readable editorial content and linked next actions | General care notes explicitly lack veterinary review; new identity checks remain paused. |
| Login, profile, account controls | Native bilingual Firebase client, Google/email/signup/verification/reset/session recovery/sign-out, safe return, recent-auth deletion gate | Configuration-off browser state verified. Real Firebase staging authentication and provider deletion still require owner setup and testing. |
| Privacy, terms | Bilingual native reading pages with account and contact links | Policy wording needs owner approval before public cutover. Old `.html` pages remain as compatibility aliases. |
| Reviewer | Existing authorized queue and actions preserved; typography, tabs, spacing and mobile layout aligned with Phase 07 | Still a legacy English-only static page, intentionally not replaced by an untested new moderation client. No reviewer-only API access was loosened. |

The shared shell now links to native account and legal routes, uses active section states, and focuses the main region without scrolling the page. Reviewer and old `.html` aliases are the remaining static UI dependencies. The pinned Vinext client-link limitation remains: shared `Link` renders an ordinary anchor for reliable navigation and history. The local Next preview has no D1; feed screenshots use visibly synthetic browser fixtures. Linux CI supplies real disposable Worker/D1 evidence.
