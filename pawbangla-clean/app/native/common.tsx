"use client";

import Link from "./link";
import { useState } from "react";
import { apiRequest } from "./api";
import { Feedback } from "./feedback";
import { useLanguage } from "./language";
import type { MemberAccount } from "./types";
import { useRemote } from "./api";

export function PageIntro({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: { href: string; label: string } }) {
  return <div className="page-intro"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>{action && <Link className="button button-primary" href={action.href}>{action.label}</Link>}</div>;
}

export function AccountGate({ children, adoption = false }: { children: React.ReactNode; adoption?: boolean }) {
  const { t } = useLanguage();
  const account = useRemote<MemberAccount>("/api/account");
  if (account.state === "loading") return <Feedback kind="loading" message={t("Checking your account…", "আপনার অ্যাকাউন্ট যাচাই হচ্ছে…")} />;
  if (account.state === "error") {
    if (account.status === 401) return <div className="feedback"><p>{t("Sign in before starting this form.", "ফর্ম শুরু করার আগে সাইন ইন করুন।")}</p><Link className="button button-primary" href={`/login?return_to=${encodeURIComponent(typeof location === "undefined" ? "/" : location.pathname)}`}>{t("Sign in", "সাইন ইন")}</Link></div>;
    return <Feedback kind="error" message={account.error} retry={account.retry} />;
  }
  if (!account.data?.exists) return <div className="feedback"><p>{t("Create your PawBangla account first.", "প্রথমে PawBangla অ্যাকাউন্ট তৈরি করুন।")}</p><Link className="button button-primary" href="/account-setup">{t("Create account", "অ্যাকাউন্ট তৈরি করুন")}</Link></div>;
  if (adoption && !account.data.canPostAdoption) return <Feedback kind="info" message={t("Rehoming opens 12 hours after account creation and requires a completed identity check. New identity checks are currently paused.", "অ্যাকাউন্ট তৈরির ১২ ঘণ্টা পর এবং পরিচয় যাচাইয়ের পর নতুন ঘরের পোস্ট দেওয়া যায়। নতুন পরিচয় যাচাই আপাতত বন্ধ আছে।")} />;
  return adoption ? <IdentityGate>{children}</IdentityGate> : <>{children}</>;
}

function IdentityGate({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const identity = useRemote<{ status: string }>("/api/identity-check");
  if (identity.state === "loading") return <Feedback kind="loading" message={t("Checking rehoming eligibility…", "নতুন ঘরের যোগ্যতা যাচাই হচ্ছে…")} />;
  if (identity.state === "error") return <Feedback kind="error" message={identity.error} retry={identity.retry} />;
  if (identity.data?.status !== "verified") return <Feedback kind="info" message={t("Rehoming requires an existing completed identity check. New checks are paused while a safe process is prepared.", "নতুন ঘরে দেওয়ার জন্য আগে সম্পন্ন পরিচয় যাচাই প্রয়োজন। নিরাপদ প্রক্রিয়া তৈরির সময় নতুন যাচাই বন্ধ আছে।")} />;
  return <>{children}</>;
}

export function SubmissionForm({ path, children, submitLabel }: { path: string; children: React.ReactNode; submitLabel: string }) {
  const { t } = useLanguage();
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending"); setError("");
    try { await apiRequest(path, { method: "POST", body: new FormData(event.currentTarget) }); setStatus("success"); }
    catch (issue) { setError(issue instanceof Error ? issue.message : "Submission failed."); setStatus("error"); }
  }
  if (status === "success") return <div className="submission-success"><Feedback kind="success" message={t("Submitted for review. It will appear publicly only after approval.", "পর্যালোচনার জন্য জমা হয়েছে। অনুমোদনের পরই প্রকাশিত হবে।")} /><Link className="button button-primary" href="/my-posts">{t("View my submissions", "আমার জমা দেওয়া পোস্ট দেখুন")}</Link></div>;
  return <form className="native-form" onSubmit={submit}>{children}{status === "error" && <Feedback kind="error" message={error} />}<button className="button button-primary" disabled={status === "sending"}>{status === "sending" ? t("Submitting…", "জমা হচ্ছে…") : submitLabel}</button></form>;
}

export function PetSpecies() {
  const { t } = useLanguage();
  return <label>{t("Animal", "প্রাণী")}<select name="species" required><option value="">{t("Choose an animal", "প্রাণী বেছে নিন")}</option>{[["Cat", "বিড়াল"], ["Dog", "কুকুর"], ["Bird", "পাখি"], ["Rabbit", "খরগোশ"], ["Fish", "মাছ"], ["Reptile", "সরীসৃপ"], ["Other", "অন্যান্য"]].map(([value, bn]) => <option key={value} value={value}>{t(value, bn)}</option>)}</select></label>;
}
