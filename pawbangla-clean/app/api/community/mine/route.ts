import { databaseRuntime } from "../../_db";
import { ensureCommunityTable, json, requireUser } from "../../_lib";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireUser();
  if (!user) return json({ error: "Sign in to view your photos." }, 401);
  try {
    const { db } = databaseRuntime();
    await ensureCommunityTable(db);
    const result = await db.prepare(`SELECT id, pet_name AS petName, status, created_at AS createdAt,
      approved_at AS approvedAt FROM community_posts WHERE owner_id = ? ORDER BY created_at DESC LIMIT 40`).bind(user.userId).all();
    return json({ posts: result.results ?? [] });
  } catch { return json({ error: "Your photos are temporarily unavailable." }, 503); }
}
