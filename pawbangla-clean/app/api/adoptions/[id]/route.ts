import { databaseRuntime } from "../../_db";
import { ensureIdentityChecksTable, json, requireUser } from "../../_lib";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!id || id.length > 100) return json({ error: "Pet not found." }, 404);
  try {
    const { db } = databaseRuntime();
    const user = await requireUser();
    const row = await db.prepare(`SELECT id, pet_name AS petName, species, age, area, details, whatsapp,
      created_at AS createdAt, approved_at AS approvedAt FROM adoptions WHERE id = ? AND status = 'approved'`)
      .bind(id).first<Record<string, unknown>>();
    if (!row) return json({ error: "This pet is not publicly available." }, 404);
    let identityChecked = false;
    if (user) {
      await ensureIdentityChecksTable(db);
      identityChecked = Boolean(await db.prepare("SELECT user_id FROM identity_checks WHERE user_id = ? AND status = 'verified'").bind(user.userId).first());
    }
    const listing: Record<string, unknown> = { ...row, photoUrl: `/api/adoptions/${encodeURIComponent(id)}/image` };
    if (!identityChecked) delete listing.whatsapp;
    return json({ listing, identityChecked });
  } catch { return json({ error: "Pet details are temporarily unavailable." }, 503); }
}
