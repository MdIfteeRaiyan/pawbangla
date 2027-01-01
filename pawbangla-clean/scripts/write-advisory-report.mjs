import { readFileSync, writeFileSync } from "node:fs";

const [beforePath, afterPath, outputPath] = process.argv.slice(2);
if (!beforePath || !afterPath || !outputPath) throw Error("Expected baseline audit, current audit, and output paths");
const before = JSON.parse(readFileSync(beforePath, "utf8"));
const after = JSON.parse(readFileSync(afterPath, "utf8"));
const remaining = new Set(Object.values(after.advisories ?? {}).map(item => item.github_advisory_id));
const notes = {
  next: "Direct framework dependency; server routing is used through Vinext. Advisory-specific features require separate reachability testing.",
  zod: "Direct dependency used by connector preview scripts, not imported by public app routes; upgraded with v3 compatibility import.",
  "es-toolkit": "Transitive through Recharts; chart component had no application imports and was removed.",
  sharp: "Transitive through Next image tooling; public app uses ordinary image elements. Patched version resolved with Next update.",
  browserslist: "Transitive through Next/Babel build tooling; not a direct request handler. Patched override needs build verification.",
  "source-map-js": "Transitive through Next/PostCSS build tooling; patched override needs build verification.",
  "@babel/core": "Transitive through Next styled-jsx; build tooling.",
  "baseline-browser-mapping": "Transitive through Next; build tooling.",
  "fast-uri": "Transitive through unused form resolver dependency; no application import found.",
  semver: "Transitive through Next tooling; no direct application import found.",
};
const rows = Object.values(before.advisories ?? {}).map(item => {
  const finding = item.findings?.[0];
  const chain = finding?.paths?.[0] ?? "unknown";
  const direct = chain.split(">").length <= 2 ? "Direct" : "Transitive";
  const state = remaining.has(item.github_advisory_id) ? "Remaining" : "Cleared in lockfile";
  const cells = [item.github_advisory_id, item.severity, item.module_name, finding?.version ?? "unknown", direct, chain, item.patched_versions || "No patch listed", state];
  return `| ${cells.map(value => String(value).replaceAll("|", "\\|")).join(" | ")} |`;
});
const counts = data => Object.entries(data.metadata?.vulnerabilities ?? {}).map(([severity, count]) => `${severity}: ${count}`).join(", ");
const detail = [...new Set(Object.values(before.advisories ?? {}).map(item => item.module_name))]
  .map(name => `- **${name}:** ${notes[name] ?? "Reachability not established; review the dependency path."}`).join("\n");
const report = `# Phase 01B dependency advisory review\n\nThis report is generated from two redacted \`pnpm audit --prod --json\` snapshots. The baseline lockfile came from Phase 01; the current lockfile has the proposed patches. "Cleared" means the advisory is absent from the current audit resolution, not that a production deployment was tested. Direct/transitive is relative to \`package.json\`.\n\nBaseline: ${counts(before)}. Current: ${counts(after)}.\n\n| Advisory | Severity | Package | Installed before | Dependency | Path | Patched version | Current audit |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n${rows.join("\n")}\n\n## Reachability and compatibility notes\n\n${detail}\n\nNext moved from 16.3.4 to 16.4.5 within the same major line. React 19.2.6, Vinext 1.0.0-beta.5, Vite 8.0.13, and Cloudflare Vite plugin 1.37.1 remain pinned. Zod moved from 3.25.76 to 4.6.6; the preview protocol imports \`zod/v3\` to retain its schema API, while the host binding already imports \`zod/v4\`. Recharts and its unused UI component were removed. The patched transitive versions are exact lockfile overrides and require the full build/browser checks. No advisory was suppressed or audit threshold lowered.\n`;
writeFileSync(outputPath, report.replaceAll("\`", "`"), "utf8");
console.log(`advisories_documented=${rows.length} remaining=${remaining.size}`);
