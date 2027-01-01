// Run only in an isolated checkout with a compile-only D1 binding and no .dev.vars.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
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
if (builtConfig.d1_databases?.length !== 1 || builtConfig.d1_databases[0].binding !== 'DB' ||
    !/^00000000-0000-4000-8000-00000000000[01]$/.test(builtConfig.d1_databases[0].database_id))
  throw Error('Worker smoke requires exactly one synthetic DB binding');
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
const wrangler = resolve(root, 'node_modules/wrangler/bin/wrangler.js');
// Pass only OS process essentials. Never inherit a developer's Cloudflare,
// Firebase, Supabase, Resend or other application credentials into test Workers.
const osKeys = new Set(['PATH', 'Path', 'SystemRoot', 'WINDIR', 'TEMP', 'TMP', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'HOME']);
const isolatedEnv = {
  ...Object.fromEntries(Object.entries(process.env).filter(([key]) => osKeys.has(key))),
  CI: 'true',
  PAWBANGLA_D1_DATABASE_ID: '00000000-0000-4000-8000-000000000001',
  PAWBANGLA_D1_DATABASE_NAME: 'pawbangla-ci-fixture',
  CLOUDFLARE_API_TOKEN: '',
  CF_API_TOKEN: '',
  WRANGLER_SEND_METRICS: 'false',
};
const migration = spawnSync(process.execPath, [wrangler, 'd1', 'migrations', 'apply', 'DB', '--local', '--config', config, '--persist-to', state], { cwd: state, env: isolatedEnv, input: 'y\n', encoding: 'utf8', timeout: 30000 });
if (migration.status !== 0) {
  rmSync(state, { recursive: true, force: true });
  throw Error('Synthetic local D1 migrations did not apply; inspect isolated Wrangler diagnostics');
}
const seedSql = "INSERT INTO directory_listing_overrides (listing_id,address,division,coverage,service_type,source_url,source_label,maps_url,last_checked_date,verification_status,active,updated_at,updated_by) VALUES ('cvasu-veterinary-hospital-khulshi','synthetic','Chattogram','Khulshi','clinic','https://example.invalid','synthetic','https://example.invalid','2027-01-01','unverified',0,1,'synthetic');";
const seed = spawnSync(process.execPath, [wrangler, 'd1', 'execute', 'DB', '--local', '--config', config, '--persist-to', state, '--yes', '--command', seedSql], { cwd: state, env: isolatedEnv, encoding: 'utf8', timeout: 30000 });
if (seed.status !== 0) {
  rmSync(state, { recursive: true, force: true });
  throw Error('Synthetic local D1 fixture did not load');
}
const child = spawn(process.execPath, [resolve(root, 'node_modules/wrangler/bin/wrangler.js'), 'dev', '--config', config, '--local', '--persist-to', state, '--ip', '127.0.0.1', '--port', String(port), '--inspector-port', '0'], {
  cwd: state,
  env: isolatedEnv,
  stdio: ['ignore', 'pipe', 'pipe'],
});
let exited = false;
let diagnostic = '';
child.once('exit', () => { exited = true; });
child.once('error', error => { exited = true; diagnostic = error.message; });
for (const stream of [child.stdout, child.stderr]) stream.on('data', chunk => { diagnostic = (diagnostic + chunk.toString()).slice(-12000); });

async function request(path, options) {
  return fetch(base + path, { signal: AbortSignal.timeout(5000), ...options });
}

async function expectStatus(path, status, options) {
  const response = await request(path, options);
  const body = await response.text();
  assert.equal(response.status, status, `${path} returned ${response.status}; body: ${body.slice(0, 160)}; Worker diagnostic: ${diagnostic.slice(-1200)}`);
  return response;
}

try {
  let ready = false;
  for (let attempt = 0; attempt < 80 && !exited; attempt++) {
    try { const response = await request('/api/auth/config'); await response.body?.cancel(); if (response.ok) { ready = true; break; } }
    catch { /* Worker is starting. */ }
    await new Promise(resolveWait => setTimeout(resolveWait, 250));
  }
  if (!ready) throw Error(/write EOF/.test(diagnostic) ? 'Local Worker did not start: Wrangler reported write EOF' : 'Local Worker did not reach HTTP readiness; inspect local Wrangler diagnostics');
  const configResponse = await request('/api/auth/config');
  assert.deepEqual(await configResponse.json(), { configured: false, config: null });
  const forged = await request('/api/me', { headers: { 'oai-authenticated-user-id': 'owner-uid', 'oai-authenticated-user-email': 'owner@example.invalid' } });
  assert.equal(forged.status, 200);
  assert.equal((await forged.json()).authenticated, false);
  await expectStatus('/api/me', 200);
  assert.equal((await (await request('/api/me')).json()).authenticated, false);
  await expectStatus('/api/account', 401);
  await expectStatus('/api/admin/me', 403, { headers: { 'oai-authenticated-user-id': 'owner-uid' } });
  await expectStatus('/api/auth/session', 403, { method: 'POST', headers: { Origin: 'https://evil.invalid', 'Content-Type': 'application/json' }, body: '{}' });
  await expectStatus('/api/auth/session', 400, { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: '{}' });
  await expectStatus('/api/auth/session', 401, { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: 'not.a.token' }) });
  const signOut = await expectStatus('/api/auth/session', 204, { method: 'DELETE', headers: { Origin: base } });
  assert.match(signOut.headers.get('set-cookie') ?? '', /__Host-pawbangla_session=;.*Max-Age=0/i);
  const directory = await request('/api/directory');
  if (directory.status !== 200) {
    const other = await Promise.all(['/api/adoptions', '/api/community', '/api/cat-alerts'].map(async path => {
      const response = await request(path);
      await response.body?.cancel();
      return `${path}=${response.status}`;
    }));
    // Worker console output can arrive after the HTTP response reaches this process.
    await new Promise(resolveWait => setTimeout(resolveWait, 250));
    const serverErrors = diagnostic.split('\n').filter(line => /Directory D1 read failed|Database is not configured|D1_ERROR|no such table|error/i.test(line)).slice(-8).join(' | ');
    throw Error(`Directory returned ${directory.status}: ${(await directory.text()).slice(0, 160)}; other APIs: ${other.join(', ')}; Worker errors: ${serverErrors || 'none captured'}`);
  }
  const directoryData = await directory.json();
  assert.ok(Array.isArray(directoryData.listings));
  assert.ok(directoryData.listings.length > 0);
  assert.ok(!directoryData.listings.some(listing => listing.id === 'cvasu-veterinary-hospital-khulshi'));
  const adoption = await request('/api/adoptions');
  assert.equal(adoption.status, 200);
  assert.deepEqual(await adoption.json(), { listings: [], identityChecked: false });
  const community = await request('/api/community');
  assert.equal(community.status, 200);
  assert.deepEqual(await community.json(), { posts: [] });
  const sos = await request('/api/cat-alerts');
  assert.equal(sos.status, 200);
  assert.deepEqual(await sos.json(), { alerts: [] });
  console.log('worker_auth_smoke=passed synthetic_local_only');
} finally {
  child.kill();
  if (!exited) await Promise.race([new Promise(resolveExit => child.once('exit', resolveExit)), new Promise(resolveWait => setTimeout(resolveWait, 2000))]);
  if (resolve(state).startsWith(resolve(tmpdir()) + sep) && state.includes('pawbangla-auth-smoke-')) rmSync(state, { recursive: true, force: true });
}
