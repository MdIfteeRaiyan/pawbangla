# Worker authentication test path

## Windows observation

In a clean Windows worktree on Node 26.15.1, frozen pnpm installation completed but the pinned `workerd` postinstall validator exited with decimal status `3221225781` (`0xC0000135`). Starting local Wrangler then exited with `write EOF` before an HTTP server became available. The configuration selected a **local** D1 binding; no production Worker or database was contacted.

The status indicates a missing DLL, but this session did not identify the exact dependency. The standard `vcruntime140.dll` and `msvcp140.dll` were not present in the inspected `System32` paths; only CLR-specific variants appeared. This makes a missing Visual C++ runtime a plausible cause, not a confirmed diagnosis. [Microsoft's loader guidance](https://learn.microsoft.com/en-us/cpp/build/troubleshooting-c-cpp-isolated-applications-and-side-by-side-assemblies) explains missing-DLL failures; [Microsoft's supported redistributable page](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist/) lists the current x64 installer. Installing or changing system software is an owner decision and was not done here. A `wsl --list` check did not complete, so WSL availability is unverified.

## Reproducible Linux path

The `worker-auth-smoke` CI job uses the pinned Node/pnpm versions, a compile-only synthetic D1 identifier, and no secrets. After building, `scripts/worker-auth-smoke.mjs` starts `wrangler dev --local` with temporary isolated state. It checks missing Firebase configuration, forged identity headers, anonymous account/admin access, invalid Origin, malformed/invalid session tokens, and sign-out cookie clearing over HTTP. It refuses to run if local environment files are present. It does not create users, send email, write production data or deploy.

The Linux job applies all three migrations to a disposable local D1 binding, inserts one hidden directory override, and checks directory, adoption, community and SOS GET contracts over HTTP alongside the authentication negatives. It uses no production credentials or resources.

Phase 03 clean Windows worktree repeated `workerd` postinstall status `3221225781`. `npm run test:worker-auth` stopped at local D1 migration; running the equivalent `wrangler d1 migrations apply DB --local --config dist/server/wrangler.json --persist-to <isolated path>` directly returned `write EOF`. This is a platform runtime failure before SQL or HTTP could be verified, not evidence that the SQL is accepted by Wrangler on Linux.

## Phase 03V environment gate

The existing `wsl.exe --list --quiet` did not complete before interruption, and the current-user WSL distribution registry had no entries. Docker was not installed. No system component was installed or changed. The prepared Linux GitHub Actions job is the practical next runtime check. Its trigger now includes `release/pawbangla-next`; it has read-only repository permission, fake D1 identifiers, local Wrangler commands and no deploy step. The Worker smoke child processes receive only OS essentials and fake identifiers, not the developer shell's application credentials. Real signed-token, cross-user and reviewer HTTP checks still require an isolated Firebase staging project; the current signed-token tests are unit tests.

The owner later confirmed that Cloudflare preview-branch builds are disabled and authorized the separate-branch push. GitHub Actions alone does not deploy.

## Linux CI result

At code commit `705f6a5`, [GitHub Actions run 53173953828](https://github.com/MdIfteeRaiyan/pawbangla/actions/runs/53173953828) passed both jobs. The Linux Worker started, `wrangler d1 migrations apply DB --local` initialized fresh disposable D1, and a hidden directory fixture was inserted. Real HTTP requests verified missing Firebase config, rejection of forged identity headers, anonymous account/reviewer denial, origin and token validation, sign-out, directory visibility, and empty adoption/community/SOS response contracts. The quality job passed frozen install, redacted scan, lint, typecheck, unit tests, migration integrity, build, Chromium regression tests and production dependency audit.

The first Linux run exposed a real D1 compatibility defect: multiline request-time DDL passed to `db.exec` failed with `SQLITE_ERROR: incomplete input`, making directory, adoption, community and SOS return 503. Fixed compatibility DDL now runs each complete, fixed statement through `db.prepare(...).run()`. The passing Worker run verifies that repair. It does not cover Firebase staging sign-in, signed-token HTTP authorization, cross-user mutation, reviewer decisions, legacy production D1 upgrade, or production storage/mail.
