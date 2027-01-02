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

The homepage flows from hero portrait to mission, API-backed adoption, directory, SOS guidance, community and trust. Public data comes from existing APIs. Example animal cards appear only after a successful empty adoption response. They use real photographs, clearly state that the animals are not available, have no contact action or fake detail pages, and never enter API results or statistics. An API error stays an error. Directory counts come from the public directory endpoint after D1 overrides are applied.

## Asset provenance

The active homepage uses **no AI-generated images**. Every editorial image is a locally stored real photograph. The pictured animals are not adoption listings, and the page labels them accordingly.

| Local file | Photographer and source | License |
| --- | --- | --- |
| `public/editorial/lamabazar-cat-photo.jpg` | [Moheen Reeyad, Lamabazar, Chattogram](https://commons.wikimedia.org/wiki/File:Bangladeshi_Cat_from_Lamabazar_(01).jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Wikimedia thumbnail reduced to 1920 px; site display crops it. |
| `public/editorial/dhaka-dog-photo.jpg` | [Simon Reza, Dhaka](https://unsplash.com/photos/brown-and-black-long-coated-dog-aTgMwfonmWY) | [Unsplash License](https://unsplash.com/license). Downloaded at 1800 px, quality 84. |
| `public/editorial/street-cat-photo.jpg` | [Ahmet Yüksek](https://unsplash.com/photos/a-gray-cat-stands-and-looks-at-the-camera-eQhxtTSq1vk). No Bangladesh location is claimed. | [Unsplash License](https://unsplash.com/license). Downloaded at 1800 px, quality 84. |
| `public/editorial/dhaka-community-dog-photo.jpg` | [mainul Islam, Dhaka](https://unsplash.com/photos/a-dog-sitting-next-to-a-tree-pyf1fL6p5gE) | [Unsplash License](https://unsplash.com/license). Downloaded at 1800 px, quality 84. |

Earlier generated editorial files were removed from the active source after the owner's zero-AI-image direction. Those bytes remain in earlier Git commits on the development branch until a separately coordinated history cleanup is authorized. No external animal image is hotlinked. DM Sans and Noto Sans Bengali came from Google Fonts' official CDN; their OFL notices are included.

## Verification limits

The dedicated native Worker browser suite captures full-page screenshots at 1440, 1280, 768, 390 and 360 pixels in English and Bengali. It checks no horizontal overflow, direct CTA navigation, directory division filtering, demo/real separation, API failure truthfulness and reduced motion. CI keeps those screenshots as an artifact. They are isolated Worker browser evidence; the real deployment and Firebase staging are separate gates. Legacy account, legal and reviewer pages retain their prior design. Full-page anchor navigation remains until the pinned Vinext client transition can be repaired and verified.
