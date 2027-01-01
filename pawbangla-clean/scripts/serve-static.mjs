// Browser smoke server for public files only. No API, credentials or production resources.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";

const publicRoot = resolve(fileURLToPath(new URL("../public/", import.meta.url)));
const mime = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png" };
const port = Number(process.env.PAWBANGLA_TEST_PORT || 4178);
createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, `http://127.0.0.1:${port}`).pathname);
    const full = resolve(publicRoot, `.${path}`);
    if (!full.startsWith(publicRoot + sep) || path.startsWith("/api/")) throw Error("not-found");
    if (!(await stat(full)).isFile()) throw Error("not-found");
    response.writeHead(200, { "Content-Type": `${mime[extname(full)] || "application/octet-stream"}; charset=utf-8`, "Cache-Control": "no-store" });
    response.end(await readFile(full));
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain" });
    response.end("Not found");
  }
}).listen(port, "127.0.0.1", () => console.log(`static-smoke-ready port=${port}`));
