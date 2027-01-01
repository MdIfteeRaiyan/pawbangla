import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { transitionModeratedPost } from '../app/api/_moderation.mjs';

function fixture() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of ['0000_long_trish_tilby.sql', '0001_community_posts.sql', '0002_runtime_tables.sql', '0003_moderation_events.sql']) {
    sqlite.exec(readFileSync(new URL(`../drizzle/${name}`, import.meta.url), 'utf8'));
  }
  const db = {
    prepare(sql) { return { bind(...args) { return { run() { const result = sqlite.prepare(sql).run(...args); return { meta: { changes: result.changes } }; } }; } }; },
    async batch(statements) { sqlite.exec('BEGIN'); try { const result = statements.map(item => item.run()); sqlite.exec('COMMIT'); return result; } catch (error) { sqlite.exec('ROLLBACK'); throw error; } },
  };
  return { sqlite, db };
}

test('moderation transition records one reason and rejects stale updates', async () => {
  const { sqlite, db } = fixture();
  try {
    sqlite.prepare(`INSERT INTO cat_alerts (id, owner_id, report_type, cat_description, event_time, location, details, contact_phone, status, created_at)
      VALUES ('fixture', 'member', 'lost', 'Synthetic pet', '2027-01-01', 'Private location', 'Private detail', '01700000000', 'pending', 1)`).run();
    assert.equal(await transitionModeratedPost(db, 'cat-sos', 'fixture', 'reviewer', 'pending', 'approved', 'Synthetic reviewer approval'), true);
    assert.equal(await transitionModeratedPost(db, 'cat-sos', 'fixture', 'reviewer', 'pending', 'rejected', 'Stale rejection request'), false);
    const rows = sqlite.prepare('SELECT from_status, to_status, reason FROM moderation_events WHERE target_id = ?').all('fixture').map(row => ({ ...row }));
    assert.deepEqual(rows, [{ from_status: 'pending', to_status: 'approved', reason: 'Synthetic reviewer approval' }]);
    assert.equal(await transitionModeratedPost(db, 'cat-sos', 'fixture', 'reviewer', 'approved', 'hidden', 'Synthetic privacy concern'), true);
    assert.equal(sqlite.prepare('SELECT status FROM cat_alerts WHERE id = ?').get('fixture').status, 'hidden');
    assert.equal(sqlite.prepare('SELECT count(*) AS count FROM moderation_events WHERE target_id = ?').get('fixture').count, 2);
  } finally { sqlite.close(); }
});
