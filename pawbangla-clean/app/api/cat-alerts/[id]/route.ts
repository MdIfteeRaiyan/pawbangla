import { ensureCatAlertsTable, json, requireUser, sameOrigin } from "../../_lib";
import { databaseRuntime } from "../../_db";
import { transitionModeratedPost } from "../../_moderation.mjs";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
  const user = await requireUser();
  if (!user) return json({ error: "Sign in to update your cat alert." }, 401);
  let action = "";
  try { action = String((await request.json() as { action?: string }).action ?? ""); } catch {}
  if (action !== "resolve") return json({ error: "Choose resolve to close this alert." }, 400);
  try {
    const { id } = await context.params;
    const { db } = databaseRuntime();
    await ensureCatAlertsTable(db);
    const owner = await db.prepare("SELECT owner_id FROM cat_alerts WHERE id = ? AND status = 'approved' AND resolved_at IS NULL")
      .bind(id).first<{ owner_id: string }>();
    if (!owner || owner.owner_id !== user.userId) return json({ error: "This active alert could not be found." }, 404);
    const changed = await transitionModeratedPost(db, "cat-sos", id, user.userId, "approved", "resolved", "Reporter marked the pet alert resolved.");
    if (!changed) return json({ error: "This active alert changed state. Refresh the page." }, 409);
    return json({ ok: true, status: "resolved" });
  } catch { return json({ error: "Could not close this alert." }, 503); }
}
