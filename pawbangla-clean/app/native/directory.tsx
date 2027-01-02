"use client";

import { useMemo, useState } from "react";
import { useRemote } from "./api";
import { Feedback } from "./feedback";
import { PageIntro } from "./common";
import { useLanguage } from "./language";
import type { DirectoryEntry } from "./types";
import { ReportControl } from "./report";

function phoneLinks(entry: DirectoryEntry) {
  const raw = entry.phoneDisplay || entry.phone || "";
  return raw.split(/[,;/]|\s+(?:or|and)\s+/i).map(part => {
    const digits = part.replace(/\D/g, "");
    if (digits.length < 9 || digits.length > 15) return null;
    const normalized = digits.startsWith("880") ? `+${digits}` : digits.startsWith("0") ? `+88${digits}` : `+${digits}`;
    return { display: part.trim() || digits, href: `tel:${normalized}` };
  }).filter((value): value is { display: string; href: string } => value !== null);
}
function safeExternal(value: string) { try { const url = new URL(value); return url.protocol === "https:" ? url.href : null; } catch { return null; } }
const divisionNames: Record<string, string> = { Barishal: "বরিশাল", Chattogram: "চট্টগ্রাম", Dhaka: "ঢাকা", Khulna: "খুলনা", Mymensingh: "ময়মনসিংহ", Rajshahi: "রাজশাহী", Rangpur: "রংপুর", Sylhet: "সিলেট" };
function verificationText(status: string, t: (en: string, bn: string) => string) {
  const labels: Record<string, [string, string]> = {
    provider_source: ["Provider-published source · details not independently checked", "সেবাদাতার প্রকাশিত উৎস · তথ্য স্বাধীনভাবে যাচাই করা হয়নি"],
    directory_source: ["Third-party directory · details not independently checked", "অন্য তালিকার উৎস · তথ্য স্বাধীনভাবে যাচাই করা হয়নি"],
    map_lead: ["Map lead · details not independently checked", "মানচিত্রের তথ্য · স্বাধীনভাবে যাচাই করা হয়নি"],
    phone_checked: ["Phone checked", "ফোনে যাচাই করা হয়েছে"],
    field_verified: ["In-person checked", "সরাসরি যাচাই করা হয়েছে"],
  };
  return t(...(labels[status] ?? ["Source not independently checked", "উৎস স্বাধীনভাবে যাচাই করা হয়নি"]));
}

export function DirectoryPage({ initialDivision = "" }: { initialDivision?: string }) {
  const { t } = useLanguage();
  const remote = useRemote<{ listings: DirectoryEntry[]; sourceReviewedDate: string }>("/api/directory");
  const [query, setQuery] = useState("");
  const [division, setDivision] = useState(initialDivision);
  const [category, setCategory] = useState("");
  const [visible, setVisible] = useState(12);
  const listings = useMemo(() => (remote.data?.listings ?? []).filter(item => (!division || item.division === division) && (!category || item.category === category) && `${item.name} ${item.description} ${item.division} ${item.coverage} ${item.serviceType}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())), [remote.data, query, division, category]);
  const divisions = [...new Set((remote.data?.listings ?? []).map(item => item.division))].sort();
  const categories = [...new Set((remote.data?.listings ?? []).map(item => item.category))].sort();
  return <div className="shell-inner content-page"><PageIntro eyebrow={t("LOCAL CARE", "কাছের সেবা")} title={t("Find animal care in Bangladesh.", "বাংলাদেশে প্রাণীর সেবা খুঁজুন।")} description={t("Search sourced clinics and shops. Listing details are not independently verified; call before you travel.", "উৎসসহ ক্লিনিক ও দোকান খুঁজুন। সব তথ্য স্বাধীনভাবে যাচাই করা হয়নি; যাওয়ার আগে ফোন করুন।")} /><div className="filters"><label>{t("Search", "খুঁজুন")}<input type="search" value={query} onChange={event => { setQuery(event.target.value); setVisible(12); }} placeholder={t("Name, service or area", "নাম, সেবা বা এলাকা")} /></label><label>{t("Division", "বিভাগ")}<select value={division} onChange={event => { setDivision(event.target.value); setVisible(12); }}><option value="">{t("All divisions", "সব বিভাগ")}</option>{divisions.map(value => <option key={value} value={value}>{t(value, divisionNames[value] ?? value)}</option>)}</select></label><label>{t("Category", "ধরন")}<select value={category} onChange={event => { setCategory(event.target.value); setVisible(12); }}><option value="">{t("All services", "সব সেবা")}</option>{categories.map(value => <option key={value} value={value}>{value === "clinic" ? t("Clinics", "ক্লিনিক") : value === "shop" ? t("Shops", "দোকান") : value}</option>)}</select></label></div>
    {remote.state === "loading" && <Feedback kind="loading" message={t("Loading listings…", "তালিকা আসছে…")} />}{remote.state === "error" && <Feedback kind="error" message={remote.error} retry={remote.retry} />}
    {remote.state === "success" && <><p className="result-count" aria-live="polite">{listings.length} {t(listings.length === 1 ? "listing found" : "listings found", "টি সেবা পাওয়া গেছে")}</p>{listings.length === 0 ? <Feedback kind="empty" message={t("No listings match. Try another area or search.", "কোনো সেবা মেলেনি। অন্য এলাকা বা শব্দ দিয়ে খুঁজুন।")} /> : <div className="directory-grid">{listings.slice(0,visible).map(item => <article className="directory-card" key={item.id}><p className="card-kicker">{item.serviceType} · {item.division}</p><h2>{item.name}</h2><p>{item.coverage || item.address}</p><p>{item.description}</p><div className="card-actions">{phoneLinks(item).map(phone => <a key={phone.href} className="button button-secondary" href={phone.href}>{t("Call", "ফোন করুন")} {phone.display}</a>)}{phoneLinks(item).length === 0 && <span className="missing-phone">{t("Phone not listed", "ফোন নম্বর নেই")}</span>}{safeExternal(item.mapsUrl) && <a href={safeExternal(item.mapsUrl)!} target="_blank" rel="noopener noreferrer">{t("View map", "মানচিত্র দেখুন")}</a>}</div><p className="source-line">{verificationText(item.verificationStatus, t)}{safeExternal(item.sourceUrl) && <> · <a href={safeExternal(item.sourceUrl)!} target="_blank" rel="noopener noreferrer">{t("Source", "উৎস")}</a></>}</p><ReportControl targetType="directory" targetId={item.id} targetLabel={item.name} /></article>)}</div>}{visible < listings.length && <button type="button" className="button button-secondary show-more" onClick={() => setVisible(value => value + 12)}>{t("Show more", "আরও দেখুন")}</button>}</>}
  </div>;
}
