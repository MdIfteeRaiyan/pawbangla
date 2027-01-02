# Interaction review — owner photography update

This review uses [Shneiderman's Eight Golden Rules](https://www.cs.umd.edu/users/ben/goldenrules.html) as the interaction checklist. It covers the native homepage, shared navigation, and the adjacent adoption, care, SOS, community and About paths. The Windows preview is a visual environment without D1, Firebase or storage; backend behavior is verified separately by the Worker integration suite.

| Rule | Observed behavior and action |
| --- | --- |
| Consistency | The same header, type scale, green/cream palette, buttons, links and feedback appear across native pages. Owner photos use the editorial layout, while actual adoption cards remain data-driven. |
| Shortcuts | The skip link, primary navigation and direct hero actions provide short paths to adoption, care and SOS. The mobile menu exposes the same destinations. |
| Informative feedback | Adoption and directory show loading, empty and error states; errors have retry actions. The division finder announces its sourced count after selection. Demo profiles are explicitly labeled and separate from live results. |
| Closure | Submission flows show pending and result states. Real Firebase and storage-backed completion remains a staging verification gate. |
| Error prevention | Required form fields, consent checks and gated actions reduce invalid submissions. Editorial images are labelled as unavailable for adoption so photography does not imply a real listing. |
| Easy reversal | Search and filter controls can be changed, the language switch can be reversed, and the mobile menu closes after navigation. Destructive account actions retain explicit confirmation. |
| User control | No autoplay media was added. Motion remains restrained and reduced-motion preferences disable link movement. The demonstration gallery can be swiped or keyboard-scrolled on narrow screens. |
| Reduce memory load | Visible field labels, division names, result counts and immediate next-step links keep choices on screen. Mobile gallery guidance now makes the sideways content discoverable. |

Browser checks use 1440, 390 and 360 pixel viewports in English and Bengali. The local preview must be opened as `http://localhost:5173`; using `127.0.0.1` with this Next development server blocks its hot-reload connection and can leave interactions unhydrated. This preview does not prove authenticated submission, live moderation, email delivery or production configuration.

Phase 08 adds an explicit Home shortcut, active-page semantics and Escape focus return to the mobile menu. Adoption empty feedback is inline; errors retain a stronger retry surface. The Community route distinguishes genuine approved posts from a six-photo owner example gallery, reducing the memory burden of interpreting an otherwise empty page. The gallery has no false engagement controls. Keyboard and responsive Chromium checks cover Home/logo return, back/forward, Bengali preference, menu operation and reduced-motion actions. A physical screen-reader and touch-device review remains pending; these checks alone do not establish WCAG conformance.
