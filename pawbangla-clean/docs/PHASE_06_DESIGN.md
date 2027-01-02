# Phase 06 art direction and verification

## References considered

The owner's supplied images show a photo-led animal welfare hero, a framed editorial nonprofit layout, and large image-first adoption profiles. We used their scale, negative space and clear call to action as reference patterns without copying page structure, branding or claims. External research: [Battersea](https://www.battersea.org.uk/), [Petfinder](https://www.petfinder.com/), [RSPCA](https://www.rspca.org.uk/), [Bideawee design case study](https://manoverboard.com/work/bideawee/) and [PAWS redesign case study](https://www.greenrubino.com/work/paws/). The useful patterns were immediate animal photography, a short path to adoption, clear wayfinding for other services, and mobile layouts that keep actions visible.

Two concepts were explored before implementation:

| Concept | Composition | Decision |
| --- | --- | --- |
| Field notes | Full-width animal portrait and large overlaid headline; distinct editorial bands for adoption, location-led care, SOS and community | Selected. It conveys the animal mission immediately while keeping real discovery paths close to the image. It also adapts to a vertical mobile reading order. |
| Neighborhood index | Cream-first typographic hero with a small image mosaic and location search as the central interaction | Deferred. It is useful but less emotionally immediate, and an image mosaic risks resembling the prior card-led homepage. |

## Phase 06B rendered comparison

The Phase 06 full-bleed field-notes hero (A) was rendered in the native Worker visual artifact at [CI run 53250586342](https://github.com/MdIfteeRaiyan/pawbangla/actions/runs/53250586342). Phase 06B renders the cream-first split hero (B) locally at normal browser zoom at 1440 and 390 pixels. The saved local screenshots are in ignored `outputs/phase06b/`; the Linux CI artifact captures five widths in both languages after the release-branch push.

| Criterion | A: full-bleed photograph | B: split editorial hero |
| --- | --- | --- |
| Emotional impact | A compelling single animal portrait | Two real animals and a warmer introduction |
| Originality | Familiar nonprofit photograph with overlaid copy | More distinctive type and asymmetrical imagery |
| Readability | Copy depends on a dark image overlay | Cream surface keeps type legible without an overlay |
| Mobile | Long portrait and text on the image | Text and action first, photograph second |
| Functional clarity | Adoption and care actions visible | Adoption, care and rehoming have distinct visible paths |

**Selected: B.** The new hero retains “A place to belong,” uses an owner-supplied cat photograph and a Bandarban dog photograph, and keeps the dog photographer link under that image. The mission is now a short strip. Adoption, care, SOS and community have distinct layouts and direct actions. The homepage presents three demonstration profiles and the adoption route six, always separate from real results. Fictional names and ages never enter API data or listing totals. Errors remain errors, with retry controls. The directory selector sends the chosen division in the route query; its counts come from the public API.

## Implemented system

Shared tokens in `app/native/design.css` use cream `#f6f4ed`, paper `#fcfbf7`, deep green `#0c3029`, ink `#18392f` and restrained orange `#b85837`. DM Sans serves Latin text; Noto Sans Bengali serves Bengali. Both fonts are self-hosted, with OFL notices in `public/fonts/`. Focus remains visible, touch controls have practical height, and motion is limited to subtle hover feedback with a reduced-motion override. The shared shell has four core destinations, language and account controls, a mobile menu, and a compact footer.

The homepage flows from split hero to compact mission, API-backed adoption, directory, SOS guidance, community and trust. Public data comes from existing APIs. Example animal cards have no contact action or fake detail pages and never enter API results or statistics. An API error stays visible above the separate examples. Directory counts come from the public directory endpoint after D1 overrides are applied.

## Asset provenance

The active homepage uses **no AI-generated images**. Every editorial image is a locally stored real photograph. The pictured animals are not adoption listings, and the page labels them accordingly. Five photographs were supplied directly by the site owner in chat. They were redrawn into clean JPEGs with ordinary image processing to strip embedded metadata; all five published files were checked for EXIF and GPS markers. No generated content was used. The sunlit hero image was cropped to keep the cat prominent on mobile. The owner requested no visible attribution for these personal photographs.

| Owner-supplied local file | Placement |
| --- | --- |
| `public/editorial/owner-cat-sunlit-hero.jpg` | Homepage hero; cropped from the supplied sunlit photograph |
| `public/editorial/owner-cat-jersey.jpg` | Homepage community editorial pair |
| `public/editorial/owner-cat-pair.jpg` | Homepage community editorial pair, original printed-photo frame retained |
| `public/editorial/owner-cat-portrait.jpg` | About page |
| `public/editorial/owner-cat-curious.jpg` | About page |

Phase 08 adds six more photographs supplied by the owner in chat on 2 January 2027. They were converted locally to quality-84 JPEGs at a maximum 1400-pixel edge using a clean bitmap; published copies have no EXIF or GPS markers. The six published files total 1,069,014 bytes compared with 10,470,665 bytes for the accessible chat images (an 89.8% byte reduction). This measures the assets, not page speed. The phone screenshot with black bars and two tabby photos of uncertain provenance were excluded; no AI image was introduced.

| Owner-supplied local file | Placement |
| --- | --- |
| `public/editorial/owner-cat-cushion.jpg` | Community example gallery and adoption demonstration profile |
| `public/editorial/owner-cats-resting.jpg` | Community example gallery |
| `public/editorial/owner-cats-together.jpg` | Community example gallery |
| `public/editorial/owner-cats-chair.jpg` | Community example gallery |
| `public/editorial/owner-kitten-standing.jpg` | Community example gallery and adoption demonstration profile |
| `public/editorial/owner-kitten-window.jpg` | Community example gallery and adoption demonstration profile |

| Local file | Photographer and source | License |
| --- | --- | --- |
| `public/editorial/lamabazar-cat-photo.jpg` | [Moheen Reeyad, Lamabazar, Chattogram](https://commons.wikimedia.org/wiki/File:Bangladeshi_Cat_from_Lamabazar_(01).jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Wikimedia thumbnail reduced to 1920 px; site display crops it. |
| `public/editorial/dhaka-dog-photo.jpg` | [Simon Reza, Dhaka](https://unsplash.com/photos/brown-and-black-long-coated-dog-aTgMwfonmWY) | [Unsplash License](https://unsplash.com/license). Downloaded at 1800 px, quality 84. |
| `public/editorial/street-cat-photo.jpg` | [Ahmet Yüksek](https://unsplash.com/photos/a-gray-cat-stands-and-looks-at-the-camera-eQhxtTSq1vk). No Bangladesh location is claimed. | [Unsplash License](https://unsplash.com/license). Downloaded at 1800 px, quality 84. |
| `public/editorial/dhaka-community-dog-photo.jpg` | [mainul Islam, Dhaka](https://unsplash.com/photos/a-dog-sitting-next-to-a-tree-pyf1fL6p5gE) | [Unsplash License](https://unsplash.com/license). Downloaded at 1800 px, quality 84. |
| `public/editorial/dhaka-ginger-cat-photo.jpg` | [Miad Khan, Dhanmondi Lake, Dhaka](https://unsplash.com/photos/an-orange-cat-sitting-outdoors-with-a-green-foliage-background-xUQEsgnWI3E) | [Unsplash License](https://unsplash.com/license). Local copy. |
| `public/editorial/jhenaidah-cat-photo.jpg` | [Al Mahmudur Rahman Fahim, Jhenaidah](https://unsplash.com/photos/a-close-up-of-a-cat-with-a-blurry-background-dXX6V8rEc3c) | [Unsplash License](https://unsplash.com/license). Local copy. |
| `public/editorial/bandarban-dog-photo.jpg` | [Samiul Haque Bhuyan, Bandarban](https://unsplash.com/photos/a-brown-and-white-dog-standing-on-top-of-a-cement-ground-vkOHtI_H2fI) | [Unsplash License](https://unsplash.com/license). Local copy. |
| `public/editorial/comilla-dog-photo.jpg` | [Mehedi Hasan, Comilla](https://unsplash.com/photos/a-dog-sitting-on-the-ground-in-the-middle-of-the-road-ioVb3qbqBpc) | [Unsplash License](https://unsplash.com/license). Local copy. |

Earlier generated editorial files were removed from the active source after the owner's zero-AI-image direction. Those bytes remain in earlier Git commits on the development branch until a separately coordinated history cleanup is authorized. No external animal image is hotlinked. DM Sans and Noto Sans Bengali came from Google Fonts' official CDN; their OFL notices are included.

## Verification limits

The dedicated native Worker browser suite captures full-page screenshots at 1440, 1280, 768, 390 and 360 pixels in English and Bengali. It checks no document overflow, direct CTA navigation, directory division filtering, demo/real separation, API failure truthfulness and reduced motion. A synthetic D1 approved adoption fixture verifies a real Worker feed and genuine directory counts; only its image bytes are substituted in CI because Supabase is intentionally absent. Browser route mocks separately test empty and error states. CI keeps screenshots as an artifact. Real deployment and Firebase staging are separate gates. Legacy account, legal and reviewer pages retain their prior design. Full-page anchor navigation remains until the pinned Vinext client transition can be repaired and verified. Windows visual preview lacks D1 and therefore shows 503 for the adoption and directory endpoints; it must not be mistaken for a production API failure.
