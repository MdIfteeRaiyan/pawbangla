# Phase 08 UX verification

## Changes and reasons

- The primary navigation now names Home, marks the active destination with `aria-current`, and restores focus to the menu button after Escape. The logo still links home. The compact footer has one About link and the necessary public, legal and data-control destinations. The repeated pre-footer strip is removed.
- Home says “approved adoption listings” and uses a short inline message for a genuine empty feed. Loading and API errors remain distinct; errors still offer Retry. Actual approved records render before the separate demonstration profiles. The six example profiles have real photographs, explicitly fictional names and ages, and no adoption inquiry.
- Community has a separate six-photo editorial gallery using owner-supplied pictures. Its shared disclosure says these are examples, not member posts or adoptable animals. Actual approved posts render first. The example gallery has no likes, comments, profile links or fabricated activity.
- The accepted homepage hero and existing authenticated submission paths remain in place. Navigation continues to use standard anchors because the pinned Vinext build previously failed to make client `Link` transitions reliable. This preserves direct URLs, refresh, history and query parameters. A framework upgrade and real built-Worker reproduction are required before changing that mechanism.
- The small orange accent text now uses `#ab4c2f`. Its calculated contrast against the shared cream `#f6f4ed` is 5.01:1, up from 4.25:1 for the previous accent. This addresses a measurable normal-text contrast defect without expanding the palette.

## Checks and limits

The Windows Next preview at `http://localhost:5173` supplied rendered visual checks. Route-mocked Chromium tests cover home/logo navigation, menu, English/Bengali persistence, adoption priority and error/empty states, community genuine/demo separation and reduced motion. Screenshots are saved as ignored `test-results/visual/` artifacts at 360, 390, 430, 768, 1280 and 1440 pixels where applicable. The local preview lacks D1, Firebase and storage, so its API 503 responses are not production evidence. Linux CI runs the built Worker with disposable D1 and the full browser suite. Real Firebase staging and physical-phone touch testing remain owner release gates.

The six new JPEG assets were measured at 1.07 MB combined versus 10.47 MB for the accessible source images. No before-build JavaScript bundle or field Core Web Vitals baseline was available; do not interpret image-byte savings as LCP or INP improvement. The gallery images lazy-load and reserve width and height. Existing homepage images and fonts retain their established loading policy. A production performance pass with field data remains pending.

The [Linux Worker visual artifact](https://github.com/MdIfteeRaiyan/pawbangla/actions/runs/53294447065/artifacts/18464656802) contains the reproducible 390-pixel Chromium laboratory timing sample and route screenshots. Run 53294447065 passed the built Worker browser suite with disposable D1. These lab numbers are not field measurements, and the Windows development preview sample must not be compared directly with them.

The remaining explicit `.html` pages are compatibility entry points, and the signed-in reviewer tool remains under its authorization gate. They were not replaced with an untested dashboard in this UX pass. Bengali legal wording still requires owner approval. No production data, settings or deployment were changed.
