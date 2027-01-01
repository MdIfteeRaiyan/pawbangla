// Conservative redacted scan of the working tree and, optionally, reachable Git history.
import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const rules = {
  "private-key": /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  "supabase-secret": /sb_secret_[A-Za-z0-9_-]{12,}/,
  "resend-key": /\bre_[A-Za-z0-9]{20,}\b/,
  "cloudflare-token-assignment": /(?:CLOUDFLARE_API_TOKEN|CF_API_TOKEN)\s*[=:]\s*["']?[A-Za-z0-9_-]{20,}/i,
  "github-token": /\bgh[pousr]_[A-Za-z0-9_]{25,}\b/,
};
const root = new URL("../../", import.meta.url);
function git(args, encoding = "utf8") {
  const result = spawnSync("git", ["-c", `safe.directory=${decodeURIComponent(root.pathname).replace(/^\//, "")}`, ...args], { cwd: root, encoding, maxBuffer: 50 * 1024 * 1024 });
  if (result.status !== 0) throw Error(`git ${args[0]} failed (${result.status})`);
  return result.stdout;
}
const findings = [];
function scan(label, bytes) {
  if (bytes.length > 20_000_000 || bytes.includes(0)) return;
  const text = bytes.toString("utf8");
  for (const [type, pattern] of Object.entries(rules)) if (pattern.test(text)) findings.push({ type, path: label });
}
const files = git(["ls-files", "--cached", "--others", "--exclude-standard", "-z"]).split("\0").filter(Boolean);
for (const path of files) {
  if (/(^|\/)(?:node_modules|dist|\.next)\//.test(path)) continue;
  try {
    const fullPath = resolve(fileURLToPath(root), path);
    if (statSync(fullPath).isFile()) scan(path, readFileSync(fullPath));
  } catch (error) { if (error.code !== "ENOENT") throw error; }
}
let historyCount = 0;
if (process.argv.includes("--history")) {
  const objects = git(["rev-list", "--objects", "--all"]).trim().split("\n");
  for (const line of objects) {
    const [sha, ...pathParts] = line.split(" ");
    if (!sha || git(["cat-file", "-t", sha]).trim() !== "blob") continue;
    const size = Number(git(["cat-file", "-s", sha]).trim());
    if (size > 20_000_000) continue;
    historyCount++;
    const content = git(["cat-file", "blob", sha], null);
    scan(`history:${pathParts.join(" ") || sha}`, content);
  }
}
console.log(`files_scanned=${files.length} history_blobs_scanned=${historyCount} findings=${findings.length}`);
for (const finding of findings) console.log(`type=${finding.type} path=${finding.path}`);
if (findings.length) process.exitCode = 1;
