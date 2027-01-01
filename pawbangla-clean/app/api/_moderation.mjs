// A conditional update and its audit event run in one D1 transaction.
const tables = { adoption: 'adoptions', community: 'community_posts', 'cat-sos': 'cat_alerts' };

/**
 * @param {D1Database} db
 * @param {'adoption' | 'community' | 'cat-sos'} target
 * @param {string} id
 * @param {string} actorId
 * @param {string} from
 * @param {string} to
 * @param {string} reason
 */
export async function transitionModeratedPost(db, target, id, actorId, from, to, reason) {
  const table = tables[target];
  const now = Date.now();
  const results = await db.batch([
    db.prepare(`UPDATE ${table} SET status = ?, reviewed_by = ?${target === 'cat-sos' && to === 'resolved' ? ', resolved_at = ?' : ''}${to === 'approved' ? ', approved_at = ?' : ''} WHERE id = ? AND status = ?`)
      .bind(...(target === 'cat-sos' && to === 'resolved' || to === 'approved' ? [to, actorId, now, id, from] : [to, actorId, id, from])),
    db.prepare(`INSERT INTO moderation_events (id, target_type, target_id, actor_id, from_status, to_status, reason, created_at)
      SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE changes() = 1`)
      .bind(crypto.randomUUID(), target, id, actorId, from, to, reason, now),
  ]);
  return Boolean(results[0].meta.changes);
}
