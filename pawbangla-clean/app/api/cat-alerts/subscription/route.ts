import { ensureCatAlertsTable, json, requireUser, sameOrigin } from "../../_lib";
import { databaseRuntime } from "../../_db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireUser();
  if (!user) return json({ authenticated: false, subscribed: false, enrollmentPaused: true, emailDeliveryConfigured: false });
  try {
    const { db } = databaseRuntime();
    await ensureCatAlertsTable(db);
    const row = await db.prepare("SELECT owner_id FROM cat_alert_subscribers WHERE owner_id = ?")
      .bind(user.userId).first();
    return json({ authenticated: true, subscribed: Boolean(row), email: user.email, enrollmentPaused: true, emailDeliveryConfigured: false });
  } catch { return json({ error: "Email alert settings are temporarily unavailable." }, 503); }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
  const user = await requireUser();
  if (!user) return json({ error: "Sign in to PawBangla before enabling email alerts." }, 401);
  return json({ error: "Pet SOS email alerts are paused until safe, bounded delivery is available.", code: "EMAIL_ALERTS_PAUSED" }, 503);
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Request origin could not be verified." }, 403);
  const user = await requireUser();
  if (!user) return json({ error: "Sign in to PawBangla to change email alert settings." }, 401);
  try {
    const { db } = databaseRuntime();
    await ensureCatAlertsTable(db);
    await db.prepare("DELETE FROM cat_alert_subscribers WHERE owner_id = ?").bind(user.userId).run();
    return json({ subscribed: false });
  } catch { return json({ error: "Could not update email alert preferences." }, 503); }
}
