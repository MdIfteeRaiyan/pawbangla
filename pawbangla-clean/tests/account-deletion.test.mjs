import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { deletePawBanglaData } from '../app/api/_account-deletion.mjs';

function fixture() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of ['0000_long_trish_tilby.sql', '0001_community_posts.sql', '0002_runtime_tables.sql', '0003_moderation_events.sql'])
    sqlite.exec(readFileSync(new URL(`../drizzle/${name}`, import.meta.url), 'utf8'));
  const db = {
    prepare(sql) { return { bind(...args) { const statement = sqlite.prepare(sql); return {
      run() { const result = statement.run(...args); return { meta: { changes: result.changes } }; },
      first() { return statement.get(...args) ?? null; },
      all() { return { results: statement.all(...args) }; },
    }; } }; },
    async batch(statements) { sqlite.exec('BEGIN'); try { const result = statements.map(item => item.run()); sqlite.exec('COMMIT'); return result; } catch (error) { sqlite.exec('ROLLBACK'); throw error; } },
  };
  return { sqlite, db };
}

test('provider failure leaves a hidden, retryable account; retry completes once', async () => {
  const { sqlite, db } = fixture();
  try {
    sqlite.prepare("INSERT INTO pawbangla_accounts (user_id,email,display_name,division,created_at,updated_at) VALUES ('member','member@example.invalid','Synthetic','Dhaka',1,1)").run();
    sqlite.prepare(`INSERT INTO adoptions (id,owner_id,caretaker_name,pet_name,species,area,details,photo_key,photo_type,status,created_at)
      VALUES ('post','member','Synthetic','Pet','Dog','Dhaka','Synthetic','private/post','image/jpeg','approved',1)`).run();
    let fail = true;
    const deleted = new Set();
    const bucket = { async delete(key) { if (fail) { fail = false; throw Error('Synthetic storage failure'); } deleted.add(key); } };
    await assert.rejects(deletePawBanglaData(db, bucket, 'member'), /Synthetic storage failure/);
    assert.equal(sqlite.prepare("SELECT status FROM account_deletions WHERE user_id = 'member'").get().status, 'processing');
    assert.equal(sqlite.prepare("SELECT status FROM adoptions WHERE id = 'post'").get().status, 'hidden');
    assert.equal(sqlite.prepare("SELECT count(*) AS count FROM pawbangla_accounts WHERE user_id = 'member'").get().count, 1);
    const result = await deletePawBanglaData(db, bucket, 'member');
    assert.deepEqual(result, { alreadyCompleted: false, removedRecords: 1 });
    assert.deepEqual([...deleted], ['private/post']);
    assert.equal(sqlite.prepare("SELECT status FROM account_deletions WHERE user_id = 'member'").get().status, 'completed');
    assert.equal(sqlite.prepare("SELECT count(*) AS count FROM adoptions WHERE id = 'post'").get().count, 0);
    assert.equal(sqlite.prepare("SELECT count(*) AS count FROM pawbangla_accounts WHERE user_id = 'member'").get().count, 0);
    assert.deepEqual(await deletePawBanglaData(db, bucket, 'member'), { alreadyCompleted: true, removedRecords: 0 });
  } finally { sqlite.close(); }
});
