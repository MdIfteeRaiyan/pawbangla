import { verifyFirebaseIdToken, sessionCookie, legacySessionClearCookie } from "../../../firebase-auth";
import { sameOriginRequest } from "../../../origin-policy.mjs";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOriginRequest(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  let body: { idToken?: unknown };
  try { body = await request.json() as { idToken?: unknown }; }
  catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  if (typeof body.idToken !== "string" || body.idToken.length > 10_000) {
    return Response.json({ error: "A Firebase sign-in token is required." }, { status: 400 });
  }
  const user = await verifyFirebaseIdToken(body.idToken);
  if (!user) return Response.json({ error: "Sign-in token is invalid or expired. Sign in again." }, { status: 401 });
  const headers = new Headers({ "Cache-Control": "no-store" });
  headers.append("Set-Cookie", sessionCookie(body.idToken, 3600));
  headers.append("Set-Cookie", legacySessionClearCookie());
  return Response.json({ user: { email: user.email, displayName: user.displayName } }, { headers });
}

export async function DELETE(request: Request) {
  if (!sameOriginRequest(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  const headers = new Headers({ "Cache-Control": "no-store" });
  headers.append("Set-Cookie", sessionCookie("", 0));
  headers.append("Set-Cookie", legacySessionClearCookie());
  return new Response(null, { status: 204, headers });
}
