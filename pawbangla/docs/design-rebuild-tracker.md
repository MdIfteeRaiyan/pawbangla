# PawBangla design and release tracker

## Reference audit (2027-01-01)

The supplied references share generous whitespace, restrained type weights, clear primary actions, real animal photography, and a small number of confident colors. The first uses a deep green editorial hero and an image mosaic; the second uses a light, centered introduction and a playful photo strip; the third uses a practical search and filter layout with photo-led adoption cards. Their content, claims, names, and statistics are examples, not PawBangla facts.

PawBangla should use its own forest green, warm off-white, and a small terracotta accent. Headings should be shorter and less heavy than the current page. The home page should lead to adoption, care discovery, and SOS in that order. Cards should have quiet borders, consistent spacing, and a clear single action. Directory provenance remains available in expandable details, without dominating each result. Mobile layouts must keep search, navigation, and calls to action usable at 320px.

## Findings

- The Cloudflare production root is `pawbangla-clean`; editing only `pawbangla` will not change the deployed site.
- The public app is one large HTML document embedded in route iframes. The language state starts in English on each load, so route navigation loses the user's choice.
- Adoption, community, and SOS need the production D1 binding; authentication needs Firebase configuration. Public APIs have returned unavailable/configuration errors in production. Styling alone cannot resolve those services.
- Adoption currently shows only an empty/error message when no real posts load. Demonstration content must stay outside the live feed and never imply availability.
- The directory exposes useful source information but its repeated badges and records make scanning difficult.

## Phases

1. **Design foundation and home:** tokens, type scale, navigation, hero, spacing, footer, responsive rules. Verify local build and page source.
2. **Adoption discovery:** live listings first; separate, explicitly fictional examples with search/filter/detail and a process preview. Never submit or contact a fictional pet. Verify empty and error states.
3. **Workflows:** audit sign-in, posting, clinic search, SOS, community, and account states; correct validation and recovery where code permits.
4. **Release:** run checks, inspect rendered pages and mobile widths, verify production secrets and migrations, deploy from `main`, and check the live site.

## Progress

- Phase 1 source work: updated design tokens, editorial photo hero, simplified home pathway grid, responsive layout, and persistent language preference. Local build, TypeScript, ESLint, and new script syntax passed.
- Phase 2 source work: eight isolated fictional profiles, search/filter/sort, detail dialog, stock-photo disclosure, and process preview. Live listings remain the primary feed above this section.
- Phase 3 and visual/browser verification: pending. No production runtime success is claimed while the API configuration is unresolved.

## Verification limits

The local computer-use browser host is unavailable in this session. Rendered screenshot and keyboard journey checks remain open until a browser is available. Production Firebase, D1, and Supabase credentials cannot be inferred from source code; their runtime configuration must be verified in Cloudflare before claiming a complete public release.

## Illustration photo provenance

The home hero and eight fictional example profiles use photographs from Pexels. The files are local copies from photo IDs 16440218, 23957292, 19830260, 20589781, 35997130, 33641709, 26840138, 14973700, and 32748123. Pexels permits website use under its [license](https://www.pexels.com/license/). Their subjects are not presented as actual PawBangla animals, available pets, or Bangladesh locations.
