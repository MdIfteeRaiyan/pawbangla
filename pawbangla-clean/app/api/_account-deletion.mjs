/**
 * Delete PawBangla data using a D1 tombstone and retryable private-media cleanup.
 * D1 mutations are batched after every provider deletion succeeds.
 * @param {D1Database} db
 * @param {{ delete: (key: string) => Promise<void> }} bucket
 * @param {string} userId
 */
export async function deletePawBanglaData(db, bucket, userId) {
  const existing = await db.prepare('SELECT status FROM account_deletions WHERE user_id = ?').bind(userId).first();
  if (existing?.status === 'completed') return { alreadyCompleted: true, removedRecords: 0 };
  await db.prepare(`INSERT INTO account_deletions (user_id, status, requested_at) VALUES (?, 'processing', ?)
    ON CONFLICT(user_id) DO NOTHING`).bind(userId, Date.now()).run();
  // Hide public posts before cross-provider cleanup. A retry can finish later.
  await db.batch([
    db.prepare("UPDATE adoptions SET status = 'hidden' WHERE owner_id = ? AND status = 'approved'").bind(userId),
    db.prepare("UPDATE community_posts SET status = 'hidden' WHERE owner_id = ? AND status = 'approved'").bind(userId),
    db.prepare("UPDATE cat_alerts SET status = 'hidden' WHERE owner_id = ? AND status = 'approved'").bind(userId),
  ]);
  const [adoptions, photos, alerts] = await Promise.all([
    db.prepare('SELECT id, photo_key AS photoKey FROM adoptions WHERE owner_id = ?').bind(userId).all(),
    db.prepare('SELECT id, photo_key AS photoKey FROM community_posts WHERE owner_id = ?').bind(userId).all(),
    db.prepare('SELECT id, photo_key AS photoKey FROM cat_alerts WHERE owner_id = ?').bind(userId).all(),
  ]);
  const owned = [
    ...(adoptions.results ?? []).map(row => ({ type: 'adoption', ...row })),
    ...(photos.results ?? []).map(row => ({ type: 'community', ...row })),
    ...(alerts.results ?? []).map(row => ({ type: 'cat-sos', ...row })),
  ];
  for (const record of owned) if (record.photoKey) await bucket.delete(record.photoKey);
  await db.batch([
    db.prepare('DELETE FROM cat_alert_email_queue WHERE alert_id IN (SELECT id FROM cat_alerts WHERE owner_id = ?)').bind(userId),
    db.prepare("DELETE FROM user_reports WHERE target_type = 'adoption' AND target_id IN (SELECT id FROM adoptions WHERE owner_id = ?)").bind(userId),
    db.prepare("DELETE FROM user_reports WHERE target_type = 'community' AND target_id IN (SELECT id FROM community_posts WHERE owner_id = ?)").bind(userId),
    db.prepare("DELETE FROM user_reports WHERE target_type = 'cat-sos' AND target_id IN (SELECT id FROM cat_alerts WHERE owner_id = ?)").bind(userId),
    db.prepare("DELETE FROM moderation_events WHERE target_type = 'adoption' AND target_id IN (SELECT id FROM adoptions WHERE owner_id = ?)").bind(userId),
    db.prepare("DELETE FROM moderation_events WHERE target_type = 'community' AND target_id IN (SELECT id FROM community_posts WHERE owner_id = ?)").bind(userId),
    db.prepare("DELETE FROM moderation_events WHERE target_type = 'cat-sos' AND target_id IN (SELECT id FROM cat_alerts WHERE owner_id = ?)").bind(userId),
    db.prepare("DELETE FROM post_likes WHERE target_type = 'adoption' AND target_id IN (SELECT id FROM adoptions WHERE owner_id = ?)").bind(userId),
    db.prepare("DELETE FROM post_likes WHERE target_type = 'community' AND target_id IN (SELECT id FROM community_posts WHERE owner_id = ?)").bind(userId),
    db.prepare('DELETE FROM moderation_events WHERE actor_id = ?').bind(userId),
    db.prepare('DELETE FROM adoptions WHERE owner_id = ?').bind(userId),
    db.prepare('DELETE FROM community_posts WHERE owner_id = ?').bind(userId),
    db.prepare('DELETE FROM cat_alerts WHERE owner_id = ?').bind(userId),
    db.prepare('DELETE FROM cat_alert_subscribers WHERE owner_id = ?').bind(userId),
    db.prepare('DELETE FROM user_reports WHERE reporter_id = ?').bind(userId),
    db.prepare('DELETE FROM identity_checks WHERE user_id = ?').bind(userId),
    db.prepare('DELETE FROM post_likes WHERE user_id = ?').bind(userId),
    db.prepare('DELETE FROM pawbangla_accounts WHERE user_id = ?').bind(userId),
    db.prepare("UPDATE account_deletions SET status = 'completed', completed_at = ? WHERE user_id = ? AND status = 'processing'").bind(Date.now(), userId),
  ]);
  return { alreadyCompleted: false, removedRecords: owned.length };
}
