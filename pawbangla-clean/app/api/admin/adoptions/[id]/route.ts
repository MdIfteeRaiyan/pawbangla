import { ensureIdentityChecksTable, json, requireReviewer, runtime, sameOrigin } from "../../../_lib";
import { transitionModeratedPost } from "../../../_moderation.mjs";
import { mayReviewRecord } from "../../../../auth-policy.mjs";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
  const reviewer = await requireReviewer();
  if (!reviewer) return json({ error: "Reviewer access required." }, 403);
  let body: { action?: string; reason?: string } = {};
  try { body = await request.json() as typeof body; } catch {}
  const action = String(body.action ?? "");
  const reason = String(body.reason ?? "").trim();
  if (!new Set(["approve", "reject", "escalate", "hide", "restore"]).has(action) || reason.length < 8 || reason.length > 500) return json({ error: "Choose an action and enter a reason of 8–500 characters." }, 400);
  try {
    const { id } = await context.params;
    const { db } = runtime();
    await ensureIdentityChecksTable(db);
    const row = await db
      .prepare("SELECT owner_id, status FROM adoptions WHERE id = ?")
      .bind(id)
      .first<{ owner_id: string; status: string }>();
    if (!row) return json({ error: "Listing not found." }, 404);
    if (!mayReviewRecord(reviewer.userId, row.owner_id)) return json({ error: "A different reviewer must handle your own listing." }, 403);
    const from: Record<string, string[]> = { approve: ["pending", "escalated"], reject: ["pending", "escalated", "hidden"], escalate: ["pending"], hide: ["approved"], restore: ["hidden"] };
    if (!from[action].includes(row.status)) return json({ error: "The listing changed state. Refresh the queue." }, 409);
    if (action === "approve") {
      const identityChecked = await db.prepare("SELECT user_id FROM identity_checks WHERE user_id = ? AND status = 'verified'").bind(row.owner_id).first();
      if (!identityChecked) return json({ error: "The caretaker's original identity document must be checked in person before this adoption post can be published." }, 409);
    }
    const status = ({ approve: "approved", reject: "rejected", escalate: "escalated", hide: "hidden", restore: "approved" } as Record<string, string>)[action];
    const changed = await transitionModeratedPost(db, "adoption", id, reviewer.userId, row.status, status, reason);
    if (!changed) return json({ error: "The listing changed state. Refresh the queue." }, 409);
    return json({ ok: true, status });
  } catch {
    return json({ error: "Could not update this listing." }, 503);
  }
}
