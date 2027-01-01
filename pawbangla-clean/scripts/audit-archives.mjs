// Read-only tar inventory. Never extracts or executes archive members.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

const patterns = {
  "private-key": /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  "supabase-secret": /sb_secret_[A-Za-z0-9_-]{12,}/,
  "resend-key": /re_[A-Za-z0-9]{16,}/,
  "firebase-web-key": /AIza[0-9A-Za-z_-]{30,}/,
  "cloudflare-token-assignment": /(?:CLOUDFLARE_API_TOKEN|CF_API_TOKEN)\s*[=:]\s*["']?[A-Za-z0-9_-]{20,}/i,
};

function field(header, start, end) {
  return header.subarray(start, end).toString("utf8").replace(/\0.*$/, "").trim();
}

for (const archivePath of process.argv.slice(2)) {
  const bytes = gunzipSync(readFileSync(archivePath), { maxOutputLength: 100_000_000 });
  let offset = 0, count = 0, total = 0, longName = null;
  const flags = [];
  while (offset + 512 <= bytes.length) {
    const header = bytes.subarray(offset, offset + 512);
    if (header.every(byte => byte === 0)) break;
    const rawName = [field(header, 345, 500), field(header, 0, 100)].filter(Boolean).join("/");
    const size = Number.parseInt(field(header, 124, 136) || "0", 8);
    const type = field(header, 156, 157) || "0";
    const next = offset + 512 + Math.ceil(size / 512) * 512;
    if (!Number.isSafeInteger(size) || size < 0 || next > bytes.length) throw Error(`Invalid tar header at entry ${count}`);
    count++;
    if (type === "L") {
      longName = bytes.subarray(offset + 512, offset + 512 + size).toString("utf8").replace(/\0.*$/, "");
      offset = next;
      continue;
    }
    const name = longName ?? rawName;
    longName = null;
    const unsafe = name.startsWith("/") || /^[A-Za-z]:/.test(name) || name.includes("\\") || name.split("/").includes("..");
    if (unsafe) flags.push(`${name}:unsafe-path`);
    if (!["0", "5"].includes(type)) flags.push(`${name}:entry-type-${type}`);
    if (/(^|\/)\.env(?:\.|$)|\.(?:pem|key|p12|pfx)$/i.test(name)) flags.push(`${name}:sensitive-file-type`);
    if (type === "0") {
      total += size;
      if (size > 20_000_000) flags.push(`${name}:oversize-scan-skipped`);
      else {
        const content = bytes.subarray(offset + 512, offset + 512 + size).toString("latin1");
        for (const [label, pattern] of Object.entries(patterns)) if (pattern.test(content)) flags.push(`${name}:${label}`);
      }
    }
    offset = next;
  }
  if (longName !== null) flags.push("unpaired-GNU-long-name");
  console.log(`archive=${archivePath} entries=${count} regular_bytes=${total} flags=${flags.length}`);
  for (const flag of flags) console.log(`flag=${flag}`);
}
