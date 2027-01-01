import { headers } from "next/headers";
import { env } from "cloudflare:workers";
import { verifyIdToken } from "./firebase-token.mjs";

export type AuthenticatedUser = {
  userId: string;
  displayName: string;
  email: string;
  fullName: string | null;
  authTime: number;
};

const SESSION_COOKIE = "__Host-pawbangla_session";

export function firebaseConfig() {
  return {
    apiKey: env.PAWBANGLA_FIREBASE_API_KEY ?? "",
    authDomain: env.PAWBANGLA_FIREBASE_AUTH_DOMAIN ?? "",
    projectId: env.PAWBANGLA_FIREBASE_PROJECT_ID ?? "",
    appId: env.PAWBANGLA_FIREBASE_APP_ID ?? "",
  };
}

export async function verifyFirebaseIdToken(token: string): Promise<AuthenticatedUser | null> {
  return verifyIdToken(token, env.PAWBANGLA_FIREBASE_PROJECT_ID ?? "");
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const requestHeaders = await headers();
  const token = readCookie(requestHeaders.get("cookie") ?? "", SESSION_COOKIE);
  return token ? verifyFirebaseIdToken(token) : null;
}

export function sessionCookie(token: string, maxAge: number) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${Math.max(0, Math.min(maxAge, 3600))}`;
}

export function legacySessionClearCookie() {
  return "pawbangla_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
}

function readCookie(cookieHeader: string, name: string): string | null {
  const prefix = `${name}=`;
  const value = cookieHeader.split(";").map(part => part.trim()).find(part => part.startsWith(prefix));
  return value ? value.slice(prefix.length) : null;
}
