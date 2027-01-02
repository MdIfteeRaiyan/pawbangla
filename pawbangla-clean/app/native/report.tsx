"use client";

import { useState } from "react";
import { apiRequest } from "./api";
import { Feedback } from "./feedback";
import { useLanguage } from "./language";

export function ReportControl({ targetType, targetId, targetLabel }: { targetType: "adoption" | "community" | "cat-sos" | "directory"; targetId: string; targetLabel: string }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSending(true); setStatus("");
    const form = new FormData(event.currentTarget);
    try { await apiRequest("/api/reports", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ targetType, targetId, targetLabel, reason: form.get("reason"), details: form.get("details") }) }); setOpen(false); setStatus(t("Report sent privately for review.", "প্রতিবেদনটি ব্যক্তিগতভাবে পর্যালোচনার জন্য পাঠানো হয়েছে।")); }
    catch (error) { setStatus(error instanceof Error ? error.message : "Could not send report."); }
    finally { setSending(false); }
  }
  const reasons = targetType === "directory" ? [["wrong_phone","Wrong phone","ভুল ফোন"],["closed","Closed","বন্ধ"],["duplicate","Duplicate","একই তালিকা"],["wrong_address","Wrong address","ভুল ঠিকানা"],["wrong_service","Wrong service","ভুল সেবা"],["source_outdated","Outdated source","পুরোনো উৎস"],["other","Other","অন্যান্য"]] : [["inappropriate","Inappropriate","অনুপযুক্ত"],["sales","Sale or payment","কেনাবেচা বা অর্থ"],["personal_information","Private information","ব্যক্তিগত তথ্য"],["false_or_misleading","False information","ভুল তথ্য"],["harassment_or_threat","Harassment","হয়রানি"],["duplicate","Duplicate","একই পোস্ট"],["other","Other","অন্যান্য"]];
  return <div className="report-control"><button type="button" className="text-button" onClick={() => setOpen(value => !value)} aria-expanded={open}>{t("Report an issue", "সমস্যা জানান")}</button>{open && <form onSubmit={submit}><label>{t("Reason", "কারণ")}<select name="reason" required><option value="">{t("Choose a reason", "কারণ বেছে নিন")}</option>{reasons.map(([value,en,bn]) => <option key={value} value={value}>{t(en,bn)}</option>)}</select></label><label>{t("Details (optional)", "বিস্তারিত (ঐচ্ছিক)")}<textarea name="details" maxLength={1200} /></label><button className="button button-secondary" disabled={sending}>{t("Send report", "প্রতিবেদন পাঠান")}</button></form>}{status && <Feedback kind={open ? "error" : "success"} message={status} />}</div>;
}
