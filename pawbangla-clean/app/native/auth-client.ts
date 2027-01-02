"use client";

import { initializeApp, getApps, type FirebaseOptions } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, signOut, reload, type Auth, type User } from "firebase/auth";

let authPromise: Promise<Auth> | null = null;
export async function clientAuth(): Promise<Auth> {
  if (!authPromise) authPromise = (async () => {
    const response = await fetch("/api/auth/config", { cache: "no-store" });
    const data = await response.json().catch(() => null) as { configured?: boolean; config?: FirebaseOptions } | null;
    if (!response.ok || !data?.configured || !data.config) throw Error("AUTH_UNAVAILABLE");
    const app = getApps()[0] ?? initializeApp(data.config);
    const auth = getAuth(app);
    await auth.authStateReady();
    return auth;
  })().catch(error => { authPromise = null; throw error; });
  return authPromise;
}

export async function clearSession() {
  const response = await fetch("/api/auth/session", { method: "DELETE", credentials: "same-origin", cache: "no-store" });
  if (!response.ok) throw Error("SESSION_CLEAR_FAILED");
}
export async function establishSession(auth: Auth, user: User) {
  await reload(user);
  if (!user.emailVerified) {
    await clearSession();
    try { await sendEmailVerification(user); }
    finally { await signOut(auth); }
    return "verify" as const;
  }
  const response = await fetch("/api/auth/session", { method: "POST", credentials: "same-origin", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: await user.getIdToken(true) }) });
  if (!response.ok) { await clearSession().catch(() => {}); throw Error("SESSION_CREATE_FAILED"); }
  return "ready" as const;
}
export async function googleSignIn(auth: Auth) {
  await clearSession();
  try { return (await signInWithPopup(auth, new GoogleAuthProvider())).user; }
  catch (error) {
    if ((error as { code?: string }).code !== "auth/popup-blocked") throw error;
    await signInWithRedirect(auth, new GoogleAuthProvider());
    return null;
  }
}
export { getRedirectResult, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, signOut };

export function safeReturn(value: string | null, fallback = "/account-setup") {
  if (!value?.startsWith("/") || value.startsWith("//") || value.includes("\\") || /[\x00-\x1f\x7f]/.test(value)) return fallback;
  try {
    const target = new URL(value, "https://pawbangla.invalid");
    const allowed = new Set(["/", "/adopt", "/find-care", "/care", "/help", "/report-cat", "/community", "/share-photo", "/about", "/account-setup", "/account-controls", "/verify-adopter", "/rehome", "/my-posts", "/privacy", "/terms"]);
    const petDetail = /^\/adopt\/[^/]+$/.test(target.pathname);
    return target.origin === "https://pawbangla.invalid" && (allowed.has(target.pathname) || petDetail) ? target.pathname + target.search + target.hash : fallback;
  } catch { return fallback; }
}

export function friendlyAuthError(error: unknown, bn: boolean) {
  const code = (error as { code?: string })?.code;
  const messages: Record<string, [string, string]> = {
    "auth/invalid-credential": ["Email or password is incorrect.", "ইমেইল বা পাসওয়ার্ড সঠিক নয়।"],
    "auth/email-already-in-use": ["This email already has an account.", "এই ইমেইলে ইতিমধ্যে অ্যাকাউন্ট আছে।"],
    "auth/weak-password": ["Use at least eight characters.", "কমপক্ষে আট অক্ষরের পাসওয়ার্ড দিন।"],
    "auth/popup-closed-by-user": ["Google sign-in was closed. Try again.", "গুগল সাইন ইন বন্ধ হয়েছে। আবার চেষ্টা করুন।"],
    "auth/unauthorized-domain": ["Sign-in is unavailable on this address.", "এই ঠিকানায় সাইন ইন চালু নেই।"],
    "auth/operation-not-allowed": ["This sign-in method is unavailable.", "এই সাইন ইন পদ্ধতি চালু নেই।"],
    "auth/network-request-failed": ["Connection failed. Try again.", "সংযোগ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।"],
    "auth/too-many-requests": ["Too many attempts. Try again later.", "অনেকবার চেষ্টা হয়েছে। পরে আবার চেষ্টা করুন।"],
  };
  const pair = messages[code ?? ""] ?? ["Sign-in could not be completed. Try again.", "সাইন ইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।"];
  return pair[bn ? 1 : 0];
}
