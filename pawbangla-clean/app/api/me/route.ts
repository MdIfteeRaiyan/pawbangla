import { accountDeletionStatus, ensureCatAlertsTable, ensureCommunityTable, ensureIdentityChecksTable, ensureMemberAccountsTable, ensurePostLikesTable, ensureSafetyReportsTable, json, runtime, sameOrigin } from "../_lib";
import { hasRecentAuthentication } from "../../auth-policy.mjs";
import { getAuthenticatedUser } from "../../firebase-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getAuthenticatedUser();
  try {
    return json({ authenticated: Boolean(user), email: user?.email ?? null,
      recentAuthentication: Boolean(user && hasRecentAuthentication(user.authTime)),
      deletionStatus: user ? await accountDeletionStatus(user.userId) : null });
  } catch { return json({ error: "Account status is temporarily unavailable." }, 503); }
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
  const user = await getAuthenticatedUser();
  if (!user) return json({ error: "Sign in with the same PawBangla account to request data deletion." }, 401);
  if (!hasRecentAuthentication(user.authTime)) return json({ error: "Sign in again before deleting account data.", code: "RECENT_SIGN_IN_REQUIRED" }, 403);
  try {
    const { db, bucket } = runtime();
    await Promise.all([ensureCommunityTable(db), ensureCatAlertsTable(db), ensureIdentityChecksTable(db), ensureMemberAccountsTable(db), ensurePostLikesTable(db), ensureSafetyReportsTable(db)]);
    const existing = await accountDeletionStatus(user.userId);
    if (existing === "completed") return json({ appDataDeleted: true, firebaseAccountDeletionPending: true,
      message: "PawBangla app data was deleted. Your Firebase sign-in identity still exists; contact the site owner for provider-account deletion." });
    await db.prepare(`INSERT INTO account_deletions (user_id, status, requested_at) VALUES (?, 'processing', ?)
      ON CONFLICT(user_id) DO NOTHING`).bind(user.userId, Date.now()).run();
    // Remove public visibility before the cross-service media cleanup begins.
    await db.batch([
      db.prepare("UPDATE adoptions SET status = 'hidden' WHERE owner_id = ? AND status = 'approved'").bind(user.userId),
      db.prepare("UPDATE community_posts SET status = 'hidden' WHERE owner_id = ? AND status = 'approved'").bind(user.userId),
      db.prepare("UPDATE cat_alerts SET status = 'hidden' WHERE owner_id = ? AND status = 'approved'").bind(user.userId),
    ]);
    const [adoptions, photos, alerts] = await Promise.all([
      db.prepare("SELECT id, photo_key AS photoKey FROM adoptions WHERE owner_id = ?").bind(user.userId).all<{ id: string; photoKey: string }>(),
      db.prepare("SELECT id, photo_key AS photoKey FROM community_posts WHERE owner_id = ?").bind(user.userId).all<{ id: string; photoKey: string }>(),
      db.prepare("SELECT id, photo_key AS photoKey FROM cat_alerts WHERE owner_id = ?").bind(user.userId).all<{ id: string; photoKey: string | null }>(),
    ]);
    const adoptionRows = adoptions.results ?? [];
    const photoRows = photos.results ?? [];
    const alertRows = alerts.results ?? [];
    const owned = [
      ...adoptionRows.map(row => ({ type: "adoption", ...row })),
      ...photoRows.map(row => ({ type: "community", ...row })),
      ...alertRows.map(row => ({ type: "cat-sos", ...row })),
    ];
    for (const record of owned) if (record.photoKey) await bucket.delete(record.photoKey);
    await db.batch([
      ...alertRows.map(row => db.prepare("DELETE FROM cat_alert_email_queue WHERE alert_id = ?").bind(row.id)),
      ...owned.map(row => db.prepare("DELETE FROM user_reports WHERE target_type = ? AND target_id = ?").bind(row.type, row.id)),
      ...owned.map(row => db.prepare("DELETE FROM moderation_events WHERE target_type = ? AND target_id = ?").bind(row.type, row.id)),
      ...owned.filter(row => row.type !== "cat-sos").map(row => db.prepare("DELETE FROM post_likes WHERE target_type = ? AND target_id = ?").bind(row.type, row.id)),
      db.prepare("DELETE FROM moderation_events WHERE actor_id = ?").bind(user.userId),
      db.prepare("DELETE FROM adoptions WHERE owner_id = ?").bind(user.userId),
      db.prepare("DELETE FROM community_posts WHERE owner_id = ?").bind(user.userId),
      db.prepare("DELETE FROM cat_alerts WHERE owner_id = ?").bind(user.userId),
      db.prepare("DELETE FROM cat_alert_subscribers WHERE owner_id = ?").bind(user.userId),
      db.prepare("DELETE FROM user_reports WHERE reporter_id = ?").bind(user.userId),
      db.prepare("DELETE FROM identity_checks WHERE user_id = ?").bind(user.userId),
      db.prepare("DELETE FROM post_likes WHERE user_id = ?").bind(user.userId),
      db.prepare("DELETE FROM pawbangla_accounts WHERE user_id = ?").bind(user.userId),
      db.prepare("UPDATE account_deletions SET status = 'completed', completed_at = ? WHERE user_id = ? AND status = 'processing'").bind(Date.now(), user.userId),
    ]);
    return json({ appDataDeleted: true, firebaseAccountDeletionPending: true, removedRecords: owned.length,
      message: "PawBangla app data was deleted. Your Firebase sign-in identity still exists; contact the site owner for provider-account deletion. Previously sent emails cannot be recalled." });
  } catch {
    return json({ error: "Deletion could not be completed. Your remaining PawBangla data has not been confirmed deleted; please retry or use the contact email in the footer." }, 503);
  }
}
