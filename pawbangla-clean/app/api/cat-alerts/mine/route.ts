import { databaseRuntime } from "../../_db";
import { ensureCatAlertsTable, json, requireUser } from "../../_lib";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireUser();
  if (!user) return json({ error: "Sign in to view your reports." }, 401);
  try {
    const { db } = databaseRuntime();
    await ensureCatAlertsTable(db);
    const result = await db.prepare(`SELECT id, report_type AS type, species, cat_description AS catDescription,
      status, created_at AS createdAt, approved_at AS approvedAt, resolved_at AS resolvedAt
      FROM cat_alerts WHERE owner_id = ? ORDER BY created_at DESC LIMIT 40`).bind(user.userId).all();
    return json({ reports: result.results ?? [] });
  } catch { return json({ error: "Your reports are temporarily unavailable." }, 503); }
}
