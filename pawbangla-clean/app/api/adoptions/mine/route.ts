import { databaseRuntime } from "../../_db";
import { json, requireUser } from "../../_lib";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireUser();
  if (!user) return json({ error: "Sign in to view your rehoming posts." }, 401);
  try {
    const { db } = databaseRuntime();
    const result = await db.prepare(`SELECT id, pet_name AS petName, species, area, status,
      created_at AS createdAt, approved_at AS approvedAt
      FROM adoptions WHERE owner_id = ? ORDER BY created_at DESC LIMIT 40`).bind(user.userId).all();
    return json({ posts: result.results ?? [] });
  } catch { return json({ error: "Your rehoming posts are temporarily unavailable." }, 503); }
}
