# Phase 01B dependency advisory review

This report is generated from two redacted `pnpm audit --prod --json` snapshots. The baseline lockfile came from Phase 01; the current lockfile has the proposed patches. "Cleared" means the advisory is absent from the current audit resolution, not that a production deployment was tested. Direct/transitive is relative to `package.json`.

Baseline: info: 0, low: 4, moderate: 17, high: 8, critical: 3. Current: info: 0, low: 3, moderate: 5, high: 0, critical: 0.

| Advisory | Severity | Package | Installed before | Dependency | Path | Patched version | Current audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GHSA-4x5r-pxfx-6jf8 | low | @babel/core | 7.29.0 | Transitive | .>next>styled-jsx>@babel/core | >=7.29.6 | Remaining |
| GHSA-c83g-rgw3-j3cx | high | browserslist | 4.28.2 | Transitive | .>next>styled-jsx>@babel/core>@babel/helper-compilation-targets>browserslist | >=4.28.7 | Cleared in lockfile |
| GHSA-73wf-gq98-2v4g | high | browserslist | 4.28.2 | Transitive | .>next>styled-jsx>@babel/core>@babel/helper-compilation-targets>browserslist | >=4.28.7 | Cleared in lockfile |
| GHSA-w5vr-8v7q-w6rv | moderate | baseline-browser-mapping | 2.10.30 | Transitive | .>next>baseline-browser-mapping | >=2.11.0 | Remaining |
| GHSA-hrr3-gc8f-f4qj | moderate | fast-uri | 3.1.7 | Transitive | .>@hookform/resolvers>ajv>fast-uri | >=3.1.8 | Remaining |
| GHSA-vcvr-r3jv-pc5j | critical | next | 16.3.4 | Direct | .>next | >=16.3.6 | Cleared in lockfile |
| GHSA-68fv-2mgg-jv7q | high | source-map-js | 1.2.1 | Transitive | .>next>postcss>source-map-js | >=1.2.2 | Cleared in lockfile |
| GHSA-wq5f-xc86-pv6w | high | sharp | 0.35.4 | Transitive | .>next>sharp | >=0.35.5 | Cleared in lockfile |
| GHSA-3w37-wq28-93x7 | moderate | next | 16.3.4 | Direct | .>next | >=16.3.8 | Cleared in lockfile |
| GHSA-4jqv-mc3x-m676 | moderate | next | 16.3.4 | Direct | .>next | >=16.3.8 | Cleared in lockfile |
| GHSA-39w2-rjm5-chcv | low | next | 16.3.4 | Direct | .>next | >=16.3.8 | Cleared in lockfile |
| GHSA-f87g-xv8r-7p7x | moderate | next | 16.3.4 | Direct | .>next | >=16.3.8 | Cleared in lockfile |
| GHSA-mcj8-r9mp-w47p | moderate | next | 16.3.4 | Direct | .>next | >=16.3.8 | Cleared in lockfile |
| GHSA-cjq9-62q9-8jv4 | high | next | 16.3.4 | Direct | .>next | >=16.3.8 | Cleared in lockfile |
| GHSA-2464-fhr4-w9xw | critical | next | 16.3.4 | Direct | .>next | >=16.4.1 | Cleared in lockfile |
| GHSA-p3m5-59mp-jv5r | high | next | 16.3.4 | Direct | .>next | >=16.4.1 | Cleared in lockfile |
| GHSA-h694-7cp9-m8p3 | moderate | next | 16.3.4 | Direct | .>next | >=16.3.8 | Cleared in lockfile |
| GHSA-673q-mjm6-r5xr | critical | next | 16.3.4 | Direct | .>next | >=16.4.1 | Cleared in lockfile |
| GHSA-mrhx-c7xc-m3w5 | high | zod | 3.25.76 | Direct | .>zod | >=4.6.6 | Cleared in lockfile |
| GHSA-w74x-v6f9-j3xg | moderate | fast-uri | 3.1.7 | Transitive | .>@hookform/resolvers>ajv>fast-uri | >=3.1.9 | Remaining |
| GHSA-xhq7-xmqj-769h | low | fast-uri | 3.1.7 | Transitive | .>@hookform/resolvers>ajv>fast-uri | >=3.1.9 | Remaining |
| GHSA-wjr9-j795-jxcr | moderate | fast-uri | 3.1.7 | Transitive | .>@hookform/resolvers>ajv>fast-uri | >=3.1.9 | Remaining |
| GHSA-333x-w4r6-6crp | low | fast-uri | 3.1.7 | Transitive | .>@hookform/resolvers>ajv>fast-uri | >=3.1.9 | Remaining |
| GHSA-mfr8-8qww-v76h | moderate | next | 16.3.4 | Direct | .>next | >=16.4.5 | Cleared in lockfile |
| GHSA-vc7v-qv4w-wrv8 | moderate | next | 16.3.4 | Direct | .>next | >=16.4.5 | Cleared in lockfile |
| GHSA-7qx7-33qx-rqx2 | moderate | next | 16.3.4 | Direct | .>next | >=16.4.5 | Cleared in lockfile |
| GHSA-f3mh-rxg3-f5g2 | moderate | next | 16.3.4 | Direct | .>next | >=16.4.5 | Cleared in lockfile |
| GHSA-pc58-hwjq-p385 | moderate | next | 16.3.4 | Direct | .>next | >=16.4.5 | Cleared in lockfile |
| GHSA-rhh4-g77r-r9qj | moderate | next | 16.3.4 | Direct | .>next | >=16.4.5 | Cleared in lockfile |
| GHSA-rfgr-cjwv-66j6 | moderate | semver | 7.8.5 | Transitive | .>next>sharp>semver | >=7.8.6 | Remaining |
| GHSA-rfgr-cjwv-66j6 | moderate | semver | 6.3.1 | Transitive | .>next>styled-jsx>@babel/core>semver | >=6.3.2 | Remaining |
| GHSA-mc5p-3gj7-h877 | high | es-toolkit | 1.50.0 | Transitive | .>recharts>es-toolkit | >=1.53.1 | Cleared in lockfile |

## Reachability and compatibility notes

- **@babel/core:** Transitive through Next styled-jsx; build tooling.
- **browserslist:** Transitive through Next/Babel build tooling; not a direct request handler. Patched override needs build verification.
- **baseline-browser-mapping:** Transitive through Next; build tooling.
- **fast-uri:** Transitive through unused form resolver dependency; no application import found.
- **next:** Direct framework dependency; server routing is used through Vinext. Advisory-specific features require separate reachability testing.
- **source-map-js:** Transitive through Next/PostCSS build tooling; patched override needs build verification.
- **sharp:** Transitive through Next image tooling; public app uses ordinary image elements. Patched version resolved with Next update.
- **zod:** Direct dependency used by connector preview scripts, not imported by public app routes; upgraded with v3 compatibility import.
- **semver:** Transitive through Next tooling; no direct application import found.
- **es-toolkit:** Transitive through Recharts; chart component had no application imports and was removed.

Next moved from 16.3.4 to 16.4.5 within the same major line. React 19.2.6, Vinext 1.0.0-beta.5, Vite 8.0.13, and Cloudflare Vite plugin 1.37.1 remain pinned. Zod moved from 3.25.76 to 4.6.6; the preview protocol imports `zod/v3` to retain its schema API, while the host binding already imports `zod/v4`. Recharts and its unused UI component were removed. The patched transitive versions are exact lockfile overrides and require the full build/browser checks. No advisory was suppressed or audit threshold lowered.
