# Phase 06 art direction and verification

## References considered

The owner's supplied images show a photo-led animal welfare hero, a framed editorial nonprofit layout, and large image-first adoption profiles. We used their scale, negative space and clear call to action as reference patterns without copying page structure, branding or claims. External research: [Battersea](https://www.battersea.org.uk/), [Petfinder](https://www.petfinder.com/), [RSPCA](https://www.rspca.org.uk/), [Bideawee design case study](https://manoverboard.com/work/bideawee/) and [PAWS redesign case study](https://www.greenrubino.com/work/paws/). The useful patterns were immediate animal photography, a short path to adoption, clear wayfinding for other services, and mobile layouts that keep actions visible.

Two concepts were explored before implementation:

| Concept | Composition | Decision |
| --- | --- | --- |
| Field notes | Full-width animal portrait and large overlaid headline; distinct editorial bands for adoption, location-led care, SOS and community | Selected. It conveys the animal mission immediately while keeping real discovery paths close to the image. It also adapts to a vertical mobile reading order. |
| Neighborhood index | Cream-first typographic hero with a small image mosaic and location search as the central interaction | Deferred. It is useful but less emotionally immediate, and an image mosaic risks resembling the prior card-led homepage. |

## Implemented system

Shared tokens in `app/native/design.css` use cream `#f6f4ed`, paper `#fcfbf7`, deep green `#0c3029`, ink `#18392f` and restrained orange `#b85837`. DM Sans serves Latin text; Noto Sans Bengali serves Bengali. Both fonts are self-hosted, with OFL notices in `public/fonts/`. Focus remains visible, touch controls have practical height, and motion is limited to subtle hover feedback with a reduced-motion override. The shared shell has four core destinations, language and account controls, a mobile menu, and a compact footer.

The homepage composition is hero portrait → mission statement → API-backed adoption preview → division-based care directory entry → reviewed SOS guidance → community and care entry → trust close. Public data is fetched through existing APIs. Adoption demo cards are rendered only after a successful empty response; they are visually labelled illustrative, have no contact action or fake detail pages, and do not enter API results or statistics. An API error stays an error. Directory counts come from the actual public directory endpoint after D1 overrides are applied.

## Asset provenance

`public/editorial/home-cat.jpg`, `preview-dog.jpg` and `preview-cat.jpg` were generated for this project with the built-in image generation tool from prompts describing calm documentary-style animal portraits in Bangladesh-inspired domestic settings. They are illustrative imagery, not photographs of actual adoptable animals or proof of a real location. JPEG copies at quality 84 are 229–263 KB each, down from roughly 2.4 MB PNG originals. The prompts are retained in the Phase 06 task conversation. The original output remains under Codex generated images. No external animal image is hotlinked. DM Sans and Noto Sans Bengali were downloaded from Google Fonts' official font CDN; their OFL notices are included.

## Verification limits

The dedicated native Worker browser suite captures full-page screenshots at 1440, 1280, 768, 390 and 360 pixels in English and Bengali. It checks no horizontal overflow, direct CTA navigation, directory division filtering, demo/real separation, API failure truthfulness and reduced motion. CI keeps those screenshots as an artifact. They are isolated Worker browser evidence; the real deployment and Firebase staging are separate gates. Legacy account, legal and reviewer pages retain their prior design. Full-page anchor navigation remains until the pinned Vinext client transition can be repaired and verified.
