// Run only in an isolated checkout with a compile-only D1 binding and no .dev.vars.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtempSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
for (const name of ['.dev.vars', '.env', '.env.local']) {
  if (existsSync(join(root, name))) throw Error(`Worker smoke requires an isolated checkout without ${name}`);
}
const config = resolve(root, 'dist/server/wrangler.json');
if (!existsSync(config)) throw Error('Build the synthetic Worker before running auth smoke');
const builtConfig = JSON.parse(readFileSync(config, 'utf8'));
if ((builtConfig.d1_databases ?? []).some(database => !/^00000000-0000-4000-8000-00000000000[01]$/.test(database.database_id))) throw Error('Worker smoke requires a synthetic D1 identifier');
const port = await new Promise((resolvePort, reject) => {
  const server = createServer();
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => {
    const address = server.address();
    server.close(() => resolvePort(address.port));
  });
});
const state = mkdtempSync(join(tmpdir(), 'pawbangla-auth-smoke-'));
const base = `http://127.0.0.1:${port}`;
const child = spawn(process.execPath, [resolve(root, 'node_modules/wrangler/bin/wrangler.js'), 'dev', '--config', config, '--local', '--persist-to', state, '--ip', '127.0.0.1', '--port', String(port), '--inspector-port', '0'], {
  cwd: state,
  env: { ...process.env, CLOUDFLARE_API_TOKEN: '', CF_API_TOKEN: '', PAWBANGLA_SUPABASE_SECRET_KEY: '', PAWBANGLA_RESEND_API_KEY: '', PAWBANGLA_FIREBASE_PROJECT_ID: '', PAWBANGLA_OWNER_UID: '', PAWBANGLA_REVIEWER_UIDS: '', WRANGLER_SEND_METRICS: 'false' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let exited = false;
let diagnostic = '';
child.once('exit', () => { exited = true; });
child.once('error', error => { exited = true; diagnostic = error.message; });
for (const stream of [child.stdout, child.stderr]) stream.on('data', chunk => { diagnostic = (diagnostic + chunk.toString()).slice(-1500); });

async function request(path, options) {
  return fetch(base + path, { signal: AbortSignal.timeout(5000), ...options });
}

try {
  let ready = false;
  for (let attempt = 0; attempt < 80 && !exited; attempt++) {
    try { const response = await request('/api/auth/config'); if (response.ok) { ready = true; break; } }
    catch { /* Worker is starting. */ }
    await new Promise(resolveWait => setTimeout(resolveWait, 250));
  }
  if (!ready) throw Error(/write EOF/.test(diagnostic) ? 'Local Worker did not start: Wrangler reported write EOF' : 'Local Worker did not reach HTTP readiness; inspect local Wrangler diagnostics');
  const configResponse = await request('/api/auth/config');
  assert.deepEqual(await configResponse.json(), { configured: false, config: null });
  const forged = await request('/api/me', { headers: { 'oai-authenticated-user-id': 'owner-uid', 'oai-authenticated-user-email': 'owner@example.invalid' } });
  assert.equal(forged.status, 200);
  assert.equal((await forged.json()).authenticated, false);
  assert.equal((await request('/api/me')).status, 200);
  assert.equal((await (await request('/api/me')).json()).authenticated, false);
  assert.equal((await request('/api/account')).status, 401);
  assert.equal((await request('/api/admin/me', { headers: { 'oai-authenticated-user-id': 'owner-uid' } })).status, 403);
  assert.equal((await request('/api/auth/session', { method: 'POST', headers: { Origin: 'https://evil.invalid', 'Content-Type': 'application/json' }, body: '{}' })).status, 403);
  assert.equal((await request('/api/auth/session', { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: '{}' })).status, 400);
  assert.equal((await request('/api/auth/session', { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: 'not.a.token' }) })).status, 401);
  const signOut = await request('/api/auth/session', { method: 'DELETE', headers: { Origin: base } });
  assert.equal(signOut.status, 204);
  assert.match(signOut.headers.get('set-cookie') ?? '', /__Host-pawbangla_session=;.*Max-Age=0/i);
  console.log('worker_auth_smoke=passed synthetic_local_only');
} finally {
  child.kill();
  if (!exited) await Promise.race([new Promise(resolveExit => child.once('exit', resolveExit)), new Promise(resolveWait => setTimeout(resolveWait, 2000))]);
  if (resolve(state).startsWith(resolve(tmpdir()) + sep) && state.includes('pawbangla-auth-smoke-')) rmSync(state, { recursive: true, force: true });
}
