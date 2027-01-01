import { ensureCatAlertsTable, json, requireReviewer, runtime, sameOrigin } from "../../../_lib";
import { transitionModeratedPost } from "../../../_moderation.mjs";
import { mayReviewRecord } from "../../../../auth-policy.mjs";

export const dynamic = "force-dynamic";

const transitions: Record<string, { from: string[]; to: string }> = {
  approve: { from: ["pending", "escalated"], to: "approved" },
  escalate: { from: ["pending"], to: "escalated" },
  reject: { from: ["pending", "escalated", "hidden"], to: "rejected" },
  hide: { from: ["approved"], to: "hidden" },
  restore: { from: ["hidden"], to: "approved" },
  resolve: { from: ["approved"], to: "resolved" },
};

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
  const reviewer = await requireReviewer();
  if (!reviewer) return json({ error: "Reviewer access required." }, 403);
  let body: { action?: string; reason?: string } = {};
  try { body = await request.json() as typeof body; } catch {}
  const action = String(body.action ?? "");
  const reason = String(body.reason ?? "").trim();
  const transition = transitions[action];
  if (!transition || reason.length < 8 || reason.length > 500) return json({ error: "Choose a valid action and enter a reason of 8–500 characters." }, 400);
  try {
    const { id } = await context.params;
    const { db } = runtime();
    await ensureCatAlertsTable(db);
    const row = await db.prepare("SELECT owner_id, status FROM cat_alerts WHERE id = ?").bind(id).first<{ owner_id: string; status: string }>();
    if (!row) return json({ error: "Report not found." }, 404);
    if (!mayReviewRecord(reviewer.userId, row.owner_id)) return json({ error: "A different reviewer must handle your own report." }, 403);
    if (!transition.from.includes(row.status)) return json({ error: "The report changed state. Refresh the queue." }, 409);
    const changed = await transitionModeratedPost(db, "cat-sos", id, reviewer.userId, row.status, transition.to, reason);
    if (!changed) return json({ error: "The report changed state. Refresh the queue." }, 409);
    return json({ ok: true, status: transition.to });
  } catch { return json({ error: "Could not update this report." }, 503); }
}
