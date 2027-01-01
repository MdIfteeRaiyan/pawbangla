import { ensureIdentityChecksTable, json, requireUser, sameOrigin } from "../_lib";
import { databaseRuntime } from "../_db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireUser();
  if (!user) return json({ authenticated: false, status: "unverified", newChecksPaused: true });
  try {
    const { db } = databaseRuntime();
    await ensureIdentityChecksTable(db);
    const row = await db.prepare("SELECT status, requested_at AS requestedAt, reviewed_at AS reviewedAt FROM identity_checks WHERE user_id = ?")
      .bind(user.userId).first<{ status: string; requestedAt: number; reviewedAt: number | null }>();
    return json({ authenticated: true, status: row?.status ?? "unverified", requestedAt: row?.requestedAt ?? null, reviewedAt: row?.reviewedAt ?? null, newChecksPaused: true });
  } catch { return json({ error: "Identity-check status is temporarily unavailable." }, 503); }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
  if (!await requireUser()) return json({ error: "Sign in to PawBangla before requesting an identity check." }, 401);
  return json({ error: "New identity checks are paused while we establish a safe verification process.", code: "IDENTITY_CHECK_PAUSED" }, 503);
}
