import { databaseRuntime } from "../../_db";
import { ensureCommunityTable, json, requireReviewer } from "../../_lib";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireReviewer())) return json({ error: "Reviewer access required." }, 403);
  try {
    const { db } = databaseRuntime();
    await ensureCommunityTable(db);
    const result = await db.prepare(`SELECT id, pet_name AS petName, caption, status, created_at AS createdAt
      FROM community_posts WHERE status IN ('pending', 'escalated', 'approved', 'hidden', 'rejected')
      ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'escalated' THEN 1 WHEN 'approved' THEN 2 ELSE 3 END, created_at DESC LIMIT 100`).all();
    const items = (result.results ?? []).map((row: Record<string, unknown>) => ({
      ...row,
      photoUrl: row.status === "rejected" ? null : `/api/admin/community/${encodeURIComponent(String(row.id))}/image`,
    }));
    return json({ items });
  } catch { return json({ error: "Community photo review is temporarily unavailable." }, 503); }
}
