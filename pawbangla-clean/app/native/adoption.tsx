"use client";

import Link from "./link";
import { useMemo, useState } from "react";
import { useRemote } from "./api";
import { AccountGate, PageIntro, PetSpecies, SubmissionForm } from "./common";
import { Feedback } from "./feedback";
import { useLanguage } from "./language";
import type { AdoptionFeed } from "./types";
import { ReportControl } from "./report";
import { DemoGallery } from "./demo-gallery";

export function AdoptionPage() {
  const { t } = useLanguage();
  const remote = useRemote<AdoptionFeed>("/api/adoptions");
  const [query, setQuery] = useState("");
  const [species, setSpecies] = useState("");
  const [sort, setSort] = useState("newest");
  const listings = useMemo(() => (remote.data?.listings ?? []).filter(item => (!species || item.species === species) && `${item.petName} ${item.species} ${item.area} ${item.details}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())).sort((a,b) => sort === "oldest" ? a.approvedAt - b.approvedAt : b.approvedAt - a.approvedAt), [remote.data, query, species, sort]);
  return <div className="shell-inner content-page"><PageIntro eyebrow={t("FREE REHOMING", "বিনামূল্যে নতুন ঘর")} title={t("Find your next companion.", "আপনার নতুন সঙ্গী খুঁজুন।")} description={t("Browse approved pets. Meet safely and never pay for an animal here.", "অনুমোদিত পোষ্যদের দেখুন। নিরাপদে দেখা করুন; এখানে প্রাণী কেনাবেচা হয় না।")} action={{ href: "/rehome", label: t("Rehome a pet", "পোষ্যকে নতুন ঘরে দিন") }} />
    <div className="filters"><label>{t("Search pets or places", "পোষ্য বা এলাকা খুঁজুন")}<input value={query} onChange={event => setQuery(event.target.value)} type="search" placeholder={t("Name, animal or area", "নাম, প্রাণী বা এলাকা")} /></label><label>{t("Animal", "প্রাণী")}<select value={species} onChange={event => setSpecies(event.target.value)}><option value="">{t("All animals", "সব প্রাণী")}</option>{["Cat","Dog","Bird","Rabbit","Fish","Reptile","Other"].map(value => <option key={value}>{value}</option>)}</select></label><label>{t("Sort", "ক্রম")}<select value={sort} onChange={event => setSort(event.target.value)}><option value="newest">{t("Newest first", "নতুন আগে")}</option><option value="oldest">{t("Oldest first", "পুরোনো আগে")}</option></select></label></div>
    {remote.state === "loading" && <Feedback kind="loading" message={t("Loading pets…", "পোষ্যদের তথ্য আসছে…")} />}
    {remote.state === "error" && <Feedback kind="error" message={remote.error} retry={remote.retry} />}
    {remote.state === "success" && <><p className="result-count" aria-live="polite">{listings.length} {t("pets found", "টি পোষ্য পাওয়া গেছে")}</p>{listings.length === 0 ? <Feedback kind="empty" message={remote.data?.listings.length ? t("No pets match these filters. Try a different search.", "এই খোঁজে কোনো পোষ্য নেই। অন্যভাবে খুঁজুন।") : t("No approved rehoming posts yet. You can check again later.", "এখনও অনুমোদিত কোনো পোস্ট নেই। পরে আবার দেখুন।")} /> : <div className="pet-grid">{listings.map(item => <article className="pet-card" key={item.id}><img src={item.photoUrl} alt={item.petName} loading="lazy" /><div><p className="card-kicker">{item.species} · {item.area}</p><h2>{item.petName}</h2><p>{item.age}</p><p>{item.details}</p><Link className="button button-secondary" href={`/adopt/${encodeURIComponent(item.id)}`}>{t("View details", "বিস্তারিত দেখুন")}</Link></div></article>)}</div>}</>}
    <div id="demonstration-gallery"><DemoGallery /></div>
  </div>;
}

export function RehomePage() {
  const { t } = useLanguage();
  return <div className="shell-inner content-page narrow-page"><PageIntro eyebrow={t("FREE REHOMING", "বিনামূল্যে নতুন ঘর")} title={t("Rehome a pet", "পোষ্যকে নতুন ঘর দিন")} description={t("Your post is reviewed before publication. Identity checks for new caretakers are currently paused, so posting may not be available yet.", "প্রকাশের আগে পোস্ট পর্যালোচনা করা হয়। নতুন পরিচয় যাচাই আপাতত বন্ধ, তাই এখন পোস্ট দেওয়া সম্ভব নাও হতে পারে।")} /><AccountGate adoption><SubmissionForm path="/api/adoptions" submitLabel={t("Submit for review", "পর্যালোচনার জন্য জমা দিন")}><label>{t("Your name", "আপনার নাম")}<input name="caretakerName" required minLength={2} maxLength={60} /></label><label>{t("Pet name", "পোষ্যের নাম")}<input name="petName" required maxLength={40} /></label><PetSpecies /><label>{t("Age", "বয়স")}<input name="age" maxLength={30} /></label><label>{t("Area", "এলাকা")}<input name="area" required minLength={2} maxLength={80} /></label><label>{t("Care details", "যত্নের বিবরণ")}<textarea name="details" required minLength={8} maxLength={800} /></label><label>{t("WhatsApp number", "হোয়াটসঅ্যাপ নম্বর")}<input name="whatsapp" type="tel" required inputMode="tel" /></label><label>{t("Pet photo (JPEG or PNG, up to 5 MB)", "পোষ্যের ছবি (JPEG বা PNG, সর্বোচ্চ ৫ MB)")}<input name="photo" type="file" accept="image/jpeg,image/png" required /></label><label className="check"><input name="caretakerConsent" type="checkbox" value="yes" required />{t("I consent to sharing my WhatsApp number with identity-checked members.", "পরিচয় যাচাই হওয়া সদস্যদের সঙ্গে আমার নম্বর শেয়ার করতে সম্মত।")}</label><label className="check"><input name="noSaleConsent" type="checkbox" value="yes" required />{t("This is free rehoming. I will not request payment.", "এটি বিনামূল্যে নতুন ঘর দেওয়া। আমি অর্থ চাইব না।")}</label></SubmissionForm></AccountGate></div>;
}

export function AdoptionDetail({ id }: { id: string }) {
  const { t } = useLanguage();
  const remote = useRemote<{ listing: AdoptionFeed["listings"][number] }>(`/api/adoptions/${encodeURIComponent(id)}`);
  return <div className="shell-inner content-page narrow-page"><Link href="/adopt" className="back-link">← {t("All pets", "সব পোষ্য")}</Link>{remote.state === "loading" && <Feedback kind="loading" message={t("Loading pet…", "পোষ্যের তথ্য আসছে…")} />}{remote.state === "error" && <Feedback kind="error" message={remote.error} retry={remote.retry} />}{remote.data && <article className="detail-page"><img src={remote.data.listing.photoUrl} alt={remote.data.listing.petName} /><p className="card-kicker">{remote.data.listing.species} · {remote.data.listing.area}</p><h1>{remote.data.listing.petName}</h1><p>{remote.data.listing.age}</p><p>{remote.data.listing.details}</p>{remote.data.listing.whatsapp ? <a className="button button-primary" href={`https://wa.me/${remote.data.listing.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">{t("Contact caretaker", "তত্ত্বাবধায়কের সঙ্গে যোগাযোগ")}</a> : <Feedback kind="info" message={t("Contact details are available only to identity-checked members. New identity checks are currently paused.", "যোগাযোগের তথ্য শুধু পরিচয় যাচাই হওয়া সদস্যরা দেখতে পারেন। নতুন যাচাই আপাতত বন্ধ।")} />}<ReportControl targetType="adoption" targetId={id} targetLabel={remote.data.listing.petName} /></article>}</div>;
}
