// Synthetic local D1 fixture for the Linux native-browser job only.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

for (const name of ['.dev.vars', '.env', '.env.local']) {
  if (existsSync(name)) throw Error(`Refusing to seed with ${name} present`);
}
const config = resolve('dist/server/wrangler.json');
const built = JSON.parse(readFileSync(config, 'utf8'));
if (built.d1_databases?.length !== 1 || built.d1_databases[0].database_id !== '00000000-0000-4000-8000-000000000001') {
  throw Error('Synthetic D1 binding required');
}
const sql = `INSERT INTO adoptions (id, owner_id, caretaker_name, pet_name, species, area, details, photo_key, photo_type, status, created_at, approved_at)
VALUES ('approved-visual-fixture', 'member-visual-fixture', 'Synthetic caretaker', 'TEST QA Gallery Pet', 'Cat', 'Chattogram', 'Synthetic browser fixture, not a real adoption listing.', 'synthetic/visual-fixture', 'image/jpeg', 'approved', 1, 2);`;
const osKeys = new Set(['PATH', 'Path', 'SystemRoot', 'WINDIR', 'TEMP', 'TMP', 'HOME']);
const env = { ...Object.fromEntries(Object.entries(process.env).filter(([key]) => osKeys.has(key))),
  PAWBANGLA_D1_DATABASE_ID: '00000000-0000-4000-8000-000000000001',
  PAWBANGLA_D1_DATABASE_NAME: 'pawbangla-ci-fixture',
  CLOUDFLARE_API_TOKEN: '', CF_API_TOKEN: '', WRANGLER_SEND_METRICS: 'false' };
const result = spawnSync(process.execPath, [resolve('node_modules/wrangler/bin/wrangler.js'), 'd1', 'execute', 'DB', '--local', '--config', config, '--persist-to', '.wrangler/native-tests', '--yes', '--command', sql], { env, encoding: 'utf8', timeout: 30000 });
if (result.status !== 0) throw Error('Synthetic native-browser D1 fixture failed');
console.log('native_browser_fixture=synthetic_local_only');
