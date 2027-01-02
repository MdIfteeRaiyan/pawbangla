"use client";

import { useEffect, useState } from "react";
import type { Auth, User } from "firebase/auth";
import Link from "./link";
import { useLanguage } from "./language";
import { clientAuth, clearSession, createUserWithEmailAndPassword, establishSession, friendlyAuthError, getRedirectResult, googleSignIn, safeReturn, sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from "./auth-client";

export function LoginPage({ returnTo, reauth = false }: { returnTo?: string; reauth?: boolean }) {
  const { language, t } = useLanguage();
  const [auth, setAuth] = useState<Auth | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const destination = safeReturn(returnTo ?? null, reauth ? "/account-controls" : "/account-setup");
  useEffect(() => {
    let active = true;
    clientAuth().then(async instance => {
      if (!active) return;
      setAuth(instance);
      const redirect = await getRedirectResult(instance);
      const user = redirect?.user ?? (!reauth ? instance.currentUser : null);
      if (user) await finish(instance, user);
      else if (reauth) setStatus(t("Sign in again to confirm this action.", "এই কাজ নিশ্চিত করতে আবার সাইন ইন করুন।"));
    }).catch(() => { if (active) setStatus(t("Sign-in is temporarily unavailable. Try again later.", "সাইন ইন সাময়িকভাবে বন্ধ আছে। পরে আবার চেষ্টা করুন।")); });
    return () => { active = false; };
  // The destination is validated from the route query; language changes keep the form mounted.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function finish(instance: Auth, user: User) {
    const result = await establishSession(instance, user);
    if (result === "verify") setStatus(t("Check your inbox, verify your email, then sign in.", "ইমেইল যাচাই করে আবার সাইন ইন করুন।"));
    else location.replace(destination);
  }
  async function run(task: () => Promise<void>) {
    if (busy || !auth) return;
    setBusy(true); setStatus("");
    try { await task(); }
    catch (error) { setStatus(friendlyAuthError(error, language === "bn")); }
    finally { setBusy(false); }
  }
  return <div className="shell-inner inner-page auth-page"><div className="auth-intro"><p className="eyebrow">{t("YOUR ACCOUNT", "আপনার অ্যাকাউন্ট")}</p><h1>{t("Care starts together.", "যত্ন শুরু হয় একসঙ্গে।")}</h1><p>{t("Sign in to share a pet photo, report an animal or manage your submissions. Browsing stays open to everyone.", "পোষ্যের ছবি শেয়ার, প্রাণীর খবর জানানো বা নিজের পোস্ট দেখতে সাইন ইন করুন। সবার জন্য তথ্য দেখা খোলা আছে।")}</p><Link href="/adopt" className="under-link">{t("Keep browsing pets", "পোষ্যদের দেখতে থাকুন")} ↗</Link></div><section className="auth-panel" aria-label={t("Sign in", "সাইন ইন")}><h2>{t("Welcome back", "আবার স্বাগতম")}</h2><button className="button button-secondary auth-google" type="button" disabled={!auth || busy} onClick={() => run(async () => { const user = await googleSignIn(auth!); if (user) await finish(auth!, user); })}>{t("Continue with Google", "গুগল দিয়ে চালিয়ে যান")}</button><p className="auth-divider">{t("or use email", "অথবা ইমেইল ব্যবহার করুন")}</p><form onSubmit={event => { event.preventDefault(); void run(async () => { await clearSession(); await finish(auth!, (await signInWithEmailAndPassword(auth!, email.trim(), password)).user); }); }}><label>{t("Email address", "ইমেইল ঠিকানা")}<input type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" required disabled={!auth || busy} /></label><label>{t("Password", "পাসওয়ার্ড")}<input type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete="current-password" required disabled={!auth || busy} /></label><button className="button button-primary" disabled={!auth || busy}>{t("Sign in", "সাইন ইন")}</button></form><div className="auth-actions"><button type="button" disabled={!auth || busy} onClick={() => { if (!email.trim() || password.length < 8) { setStatus(t("Enter your email and a password with at least eight characters.", "ইমেইল ও কমপক্ষে আট অক্ষরের পাসওয়ার্ড দিন।")); return; } void run(async () => { await clearSession(); const created = (await createUserWithEmailAndPassword(auth!, email.trim(), password)).user; try { await sendEmailVerification(created); setStatus(t("Account created. Verify the email we sent, then sign in.", "অ্যাকাউন্ট তৈরি হয়েছে। পাঠানো ইমেইল যাচাই করে সাইন ইন করুন।")); } finally { await signOut(auth!); } }); }}>{t("Create account", "অ্যাকাউন্ট তৈরি করুন")}</button><button type="button" disabled={!auth || busy} onClick={() => { if (!email.trim()) { setStatus(t("Enter your email address first.", "প্রথমে ইমেইল ঠিকানা দিন।")); return; } void run(async () => { await sendPasswordResetEmail(auth!, email.trim()); setStatus(t("If this email has an account, a reset link has been sent.", "এই ইমেইলে অ্যাকাউন্ট থাকলে পাসওয়ার্ড পরিবর্তনের লিংক পাঠানো হয়েছে।")); }); }}>{t("Forgot password?", "পাসওয়ার্ড ভুলে গেছেন?")}</button></div><p className="auth-status" role="status" aria-live="polite">{busy ? t("Please wait…", "অপেক্ষা করুন…") : status}</p><p className="auth-note">{t("Firebase Authentication handles your password. Verify your email before using account features.", "Firebase Authentication আপনার পাসওয়ার্ড পরিচালনা করে। অ্যাকাউন্টের সুবিধা ব্যবহারের আগে ইমেইল যাচাই করুন।")}</p></section></div>;
}
