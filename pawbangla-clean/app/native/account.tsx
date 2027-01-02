"use client";

import { useState } from "react";
import Link from "./link";
import { apiRequest, useRemote } from "./api";
import { clientAuth, signOut } from "./auth-client";
import { Feedback } from "./feedback";
import { useLanguage } from "./language";
import type { MemberAccount, Session } from "./types";

const divisions = ["Barishal", "Chattogram", "Dhaka", "Khulna", "Mymensingh", "Rajshahi", "Rangpur", "Sylhet"];

export function AccountPage() {
  const { t } = useLanguage();
  const remote = useRemote<MemberAccount>("/api/account");
  const [saved, setSaved] = useState<MemberAccount | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const account = saved ?? remote.data;
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const result = await apiRequest<MemberAccount>("/api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ displayName: form.get("displayName"), division: form.get("division") }) });
      setSaved(result);
      setMessage(t("Your profile was saved.", "আপনার প্রোফাইল সংরক্ষিত হয়েছে।"));
    } catch { setMessage(t("The profile could not be saved. Your entries are still here; try again.", "প্রোফাইল সংরক্ষণ করা যায়নি। লেখা এখানেই আছে; আবার চেষ্টা করুন।")); }
    finally { setBusy(false); }
  }
  async function leave() {
    if (busy) return; setBusy(true);
    try { await fetch("/api/auth/session", { method: "DELETE", credentials: "same-origin" }).then(response => { if (!response.ok) throw Error(); });
      await clientAuth().then(signOut).catch(() => {}); location.replace("/"); }
    catch { setMessage(t("Could not sign out. Please retry.", "সাইন আউট করা যায়নি। আবার চেষ্টা করুন।")); setBusy(false); }
  }
  return <div className="shell-inner inner-page"><header className="inner-heading"><p className="eyebrow">{t("YOUR ACCOUNT", "আপনার অ্যাকাউন্ট")}</p><h1>{t("A few details, kept private.", "কিছু তথ্য, ব্যক্তিগতভাবেই।")}</h1><p>{t("Your profile helps protect submissions. It does not appear on public pet posts.", "আপনার প্রোফাইল পোস্ট সুরক্ষিত রাখতে সাহায্য করে। এটি প্রকাশ্য পোষ্য পোস্টে দেখা যায় না।")}</p></header>
    {remote.state === "loading" && <Feedback kind="loading" message={t("Checking account…", "অ্যাকাউন্ট দেখা হচ্ছে…")} />}
    {remote.state === "error" && (remote.status === 401 ? <div className="inner-callout"><p>{t("Sign in to create or manage your profile.", "প্রোফাইল তৈরি বা পরিচালনা করতে সাইন ইন করুন।")}</p><Link className="button button-primary" href="/login?return_to=%2Faccount-setup">{t("Sign in", "সাইন ইন")}</Link></div> : <Feedback kind="error" message={remote.error} retry={remote.retry} />)}
    {account && <div className="account-layout"><section className="account-form-section"><p className="section-index">01 / {t("PROFILE", "প্রোফাইল")}</p><h2>{account.exists ? t("Manage your profile", "প্রোফাইল পরিচালনা করুন") : t("Create your profile", "প্রোফাইল তৈরি করুন")}</h2><p>{t("Signed in as", "সাইন ইন করেছেন")} <strong>{account.email}</strong></p><form className="native-form" key={account.account?.createdAt ?? "new"} onSubmit={save}><label>{t("Name to use on your account", "অ্যাকাউন্টে ব্যবহারের নাম")}<input name="displayName" autoComplete="name" minLength={2} maxLength={60} defaultValue={account.account?.displayName ?? ""} required /></label><label>{t("Your division", "আপনার বিভাগ")}<select name="division" defaultValue={account.account?.division ?? ""} required><option value="">{t("Choose a division", "বিভাগ বেছে নিন")}</option>{divisions.map(division => <option key={division} value={division}>{division}</option>)}</select></label><button className="button button-primary" disabled={busy}>{busy ? t("Saving…", "সংরক্ষণ হচ্ছে…") : t("Save profile", "প্রোফাইল সংরক্ষণ করুন")}</button></form>{message && <p role="status" className="form-note">{message}</p>}</section><aside className="account-links"><p className="section-index">02 / {t("NEXT STEPS", "পরের ধাপ")}</p><h2>{t("Your PawBangla activity", "PawBangla-তে আপনার কাজ")}</h2><p>{t("Photos and Pet SOS reports can be submitted after your profile is created. Adoption posting also requires the waiting period and a previous identity check. New checks remain paused.", "প্রোফাইল তৈরির পর ছবি ও পোষ্য SOS রিপোর্ট জমা দিতে পারবেন। দত্তক পোস্টের জন্য অপেক্ষার সময় এবং আগের পরিচয় যাচাইও প্রয়োজন। নতুন যাচাই এখন বন্ধ।")}</p><Link className="under-link" href="/my-posts">{t("View my submissions", "আমার জমা দেওয়া পোস্ট দেখুন")} ↗</Link><Link className="under-link" href="/account-controls">{t("Privacy and deletion controls", "গোপনীয়তা ও তথ্য মোছার নিয়ন্ত্রণ")} ↗</Link><button className="text-button" type="button" onClick={leave} disabled={busy}>{t("Sign out", "সাইন আউট")}</button></aside></div>}</div>;
}

export function AccountControlsPage() {
  const { t } = useLanguage();
  const session = useRemote<Session & { recentAuthentication?: boolean }>("/api/me");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const active = Boolean(session.data?.authenticated && session.data.recentAuthentication && session.data.deletionStatus !== "completed");
  async function remove() {
    if (!active || !confirmed || busy) return;
    setBusy(true); setMessage("");
    try {
      const result = await apiRequest<{ message: string; firebaseAccountDeletionPending: boolean }>("/api/me", { method: "DELETE" });
      setMessage(result.message);
      setConfirmed(false);
      session.retry();
    } catch { setMessage(t("Deletion could not be confirmed. Please retry or contact PawBangla.", "তথ্য মোছা নিশ্চিত করা যায়নি। আবার চেষ্টা করুন বা PawBangla-তে যোগাযোগ করুন।")); }
    finally { setBusy(false); }
  }
  return <div className="shell-inner inner-page legal-layout"><header className="inner-heading"><p className="eyebrow">{t("ACCOUNT CONTROLS", "অ্যাকাউন্ট নিয়ন্ত্রণ")}</p><h1>{t("Your data, your choice.", "আপনার তথ্য, আপনার সিদ্ধান্ত।")}</h1><p>{t("Review what deletion covers before confirming a permanent request.", "স্থায়ীভাবে তথ্য মোছার আগে কী কী সরানো হবে দেখে নিন।")}</p></header><section className="legal-copy"><h2>{t("What PawBangla removes", "PawBangla যা মুছে দেয়")}</h2><p>{t("Your adoption posts and photos, community posts and photos, Pet SOS reports and photos, private reports, alert subscription and identity-check record associated with this account.", "এই অ্যাকাউন্টের দত্তক ও কমিউনিটি পোস্ট এবং ছবি, পোষ্য SOS রিপোর্ট ও ছবি, ব্যক্তিগত অভিযোগ, সতর্কবার্তার সদস্যতা এবং পরিচয় যাচাইয়ের তথ্য।")}</p><h2>{t("What remains", "যা থেকে যায়")}</h2><p>{t("Your Firebase sign-in identity is not deleted here. Sent emails, public information copied by others and routine provider backups cannot be recalled.", "Firebase-এ সাইন ইন পরিচয় এখানে মোছা হয় না। পাঠানো ইমেইল, অন্যদের কপি করা প্রকাশ্য তথ্য এবং সেবাদাতার নিয়মিত ব্যাকআপ ফিরিয়ে নেওয়া যায় না।")}</p><p><Link className="under-link" href="/privacy">{t("Read the privacy notice", "গোপনীয়তার বিজ্ঞপ্তি পড়ুন")} ↗</Link></p></section><section className="delete-section" aria-label={t("Delete PawBangla data", "PawBangla তথ্য মুছুন")}>
    {session.state === "loading" && <Feedback kind="loading" message={t("Checking account access…", "অ্যাকাউন্টের প্রবেশাধিকার দেখা হচ্ছে…")} />}
    {session.state === "error" && <Feedback kind="error" message={session.error} retry={session.retry} />}
    {session.state === "success" && !session.data?.authenticated && <div className="inner-callout"><p>{t("Sign in with the account that owns this data.", "যে অ্যাকাউন্টে এই তথ্য আছে, সেটি দিয়ে সাইন ইন করুন।")}</p><Link className="button button-primary" href="/login?return_to=%2Faccount-controls">{t("Sign in", "সাইন ইন")}</Link></div>}
    {session.data?.deletionStatus === "completed" && <Feedback kind="info" message={t("PawBangla app data has been removed. Your Firebase sign-in identity still exists; contact the site owner for provider account deletion.", "PawBangla-র তথ্য মোছা হয়েছে। Firebase-এ সাইন ইন পরিচয় এখনও আছে; সেটি মোছার জন্য সাইট মালিকের সঙ্গে যোগাযোগ করুন।")} />}
    {session.data?.authenticated && !session.data.recentAuthentication && session.data.deletionStatus !== "completed" && <div className="inner-callout"><p>{t("Sign in again to confirm this sensitive action.", "এই গুরুত্বপূর্ণ কাজ নিশ্চিত করতে আবার সাইন ইন করুন।")}</p><Link className="button button-secondary" href="/login?reauth=1&return_to=%2Faccount-controls">{t("Sign in again", "আবার সাইন ইন করুন")}</Link></div>}
    {active && <><p>{session.data?.deletionStatus === "processing" ? t("A previous deletion stopped partway through. Retry to finish removing remaining data.", "আগেরবার তথ্য মোছা মাঝপথে থেমেছিল। বাকি তথ্য সরাতে আবার চেষ্টা করুন।") : t("This cannot be undone. Your Firebase sign-in identity remains.", "এই কাজ ফেরানো যাবে না। Firebase সাইন ইন পরিচয় থেকে যাবে।")}</p><label className="confirm-line"><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />{t("I understand this deletes my PawBangla submissions and account-related records.", "আমি বুঝেছি এতে PawBangla-তে আমার জমা দেওয়া পোস্ট ও অ্যাকাউন্টের তথ্য মুছে যাবে।")}</label><button className="button delete-button" type="button" disabled={!confirmed || busy} onClick={remove}>{busy ? t("Removing data…", "তথ্য মোছা হচ্ছে…") : t("Delete my PawBangla data", "আমার PawBangla তথ্য মুছুন")}</button></>}
    {message && <p role="status">{message}</p>}
  </section></div>;
}
