import { databaseRuntime } from "../../_db";
import { ensureCatAlertsTable, json, requireReviewer } from "../../_lib";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireReviewer())) return json({ error: "Reviewer access required." }, 403);
  try {
    const { db } = databaseRuntime();
    await ensureCatAlertsTable(db);
    const result = await db.prepare(`SELECT id, report_type AS type, species, cat_description AS catDescription, status,
      event_time AS eventTime, location, landmark, latitude, longitude, details, contact_phone AS contactPhone,
      photo_key AS photoKey, created_at AS createdAt FROM cat_alerts
      WHERE status IN ('pending', 'escalated', 'approved', 'hidden', 'resolved', 'rejected')
      ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'escalated' THEN 1 WHEN 'approved' THEN 2 ELSE 3 END, created_at DESC LIMIT 100`).all();
    const items = (result.results ?? []).map((row: Record<string, unknown>) => ({
      ...row,
      photoUrl: row.photoKey && row.status !== "rejected" && row.status !== "resolved" ? `/api/admin/cat-alerts/${encodeURIComponent(String(row.id))}/image` : null,
    }));
    return json({ items, emailRetries: [] });
  } catch { return json({ error: "Cat alert review is temporarily unavailable." }, 503); }
}
