import { fileURLToPath } from "node:url";

// A visual-only preview for Windows hosts where workerd exits before readiness.
// The local Worker shim has no D1, storage, Firebase, or production credentials.
process.env.PAWBANGLA_LOCAL_PREVIEW = "1";
const cliUrl = new URL("../node_modules/next/dist/bin/next", import.meta.url);
const cli = fileURLToPath(cliUrl);
process.argv = [process.execPath, cli, "dev", "--webpack", "-p", "5173"];
await import(cliUrl.href);
