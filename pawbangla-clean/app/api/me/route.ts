import { accountDeletionStatus, ensureCatAlertsTable, ensureCommunityTable, ensureIdentityChecksTable, ensureMemberAccountsTable, ensurePostLikesTable, ensureSafetyReportsTable, json, runtime, sameOrigin } from "../_lib";
import { hasRecentAuthentication } from "../../auth-policy.mjs";
import { getAuthenticatedUser } from "../../firebase-auth";
import { deletePawBanglaData } from "../_account-deletion.mjs";
import { databaseRuntime } from "../_db";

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
    const { db } = databaseRuntime();
    await Promise.all([ensureCommunityTable(db), ensureCatAlertsTable(db), ensureIdentityChecksTable(db), ensureMemberAccountsTable(db), ensurePostLikesTable(db), ensureSafetyReportsTable(db)]);
    if (await accountDeletionStatus(user.userId) === "completed") return json({ appDataDeleted: true, firebaseAccountDeletionPending: true,
      removedRecords: 0, message: "PawBangla app data was deleted. Your Firebase sign-in identity still exists; contact the site owner for provider-account deletion." });
    const { bucket } = runtime();
    const result = await deletePawBanglaData(db, bucket, user.userId);
    return json({ appDataDeleted: true, firebaseAccountDeletionPending: true, removedRecords: result.removedRecords,
      message: "PawBangla app data was deleted. Your Firebase sign-in identity still exists; contact the site owner for provider-account deletion. Previously sent emails cannot be recalled." });
  } catch {
    return json({ error: "Deletion could not be completed. Your remaining PawBangla data has not been confirmed deleted; please retry or use the contact email in the footer." }, 503);
  }
}
