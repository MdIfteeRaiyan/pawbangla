"use client";

import { useState } from "react";
import Link from "./link";
import { useRemote } from "./api";
import { DemoGallery } from "./demo-gallery";
import { Feedback } from "./feedback";
import { useLanguage } from "./language";
import type { AdoptionFeed, DirectoryEntry } from "./types";

const divisions = [
  { en: "Chattogram", bn: "চট্টগ্রাম" }, { en: "Dhaka", bn: "ঢাকা" },
  { en: "Rajshahi", bn: "রাজশাহী" }, { en: "Khulna", bn: "খুলনা" },
  { en: "Sylhet", bn: "সিলেট" }, { en: "Rangpur", bn: "রংপুর" },
  { en: "Barishal", bn: "বরিশাল" }, { en: "Mymensingh", bn: "ময়মনসিংহ" },
];

function Hero() {
  const { t } = useLanguage();
  return <section className="hp-hero" aria-labelledby="home-title"><div className="shell-inner hp-hero-layout">
    <div className="hp-hero-copy"><p className="hp-hero-overline">{t("PAWBANGLA · BANGLADESH", "PAWBANGLA · বাংলাদেশ")}</p><h1 id="home-title">{t("A place to", "সবার জন্য")} <em>{t("belong.", "একটি ঘর।")}</em></h1><p>{t("Free pet rehoming, local care and a community that looks out for animals.", "বিনামূল্যে পোষ্যকে নতুন ঘর দেওয়া, কাছের সেবার তথ্য আর প্রাণীদের পাশে থাকা একটি কমিউনিটি।")}</p><div className="hp-hero-actions"><Link href="/adopt" className="hp-hero-primary">{t("Meet the pets", "পোষ্যদের দেখুন")} <span aria-hidden="true">↗</span></Link><Link href="/find-care" className="hp-hero-secondary">{t("Find local care", "কাছের সেবা খুঁজুন")} <span aria-hidden="true">↗</span></Link></div><Link className="hp-hero-rehome" href="/rehome">{t("Need to rehome a pet? Start here", "পোষ্যকে নতুন ঘর দিতে চান? এখানে শুরু করুন")} ↗</Link></div>
    <div className="hp-hero-media"><figure className="hp-hero-main-photo"><img src="/editorial/owner-cat-sunlit-hero.jpg" width="810" height="1000" alt={t("An orange and white cat resting in the afternoon sun", "বিকেলের রোদে বিশ্রাম নিচ্ছে একটি কমলা-সাদা বিড়াল")} fetchPriority="high" /></figure><figure className="hp-hero-side-photo"><img src="/editorial/bandarban-dog-photo.jpg" alt={t("Light brown dog photographed in Bandarban", "বান্দরবানে তোলা হালকা বাদামি কুকুরের ছবি")} /><figcaption><a href="https://unsplash.com/photos/a-brown-and-white-dog-standing-on-top-of-a-cement-ground-vkOHtI_H2fI" target="_blank" rel="noopener noreferrer">{t("Photo: Samiul Haque Bhuyan · Bandarban", "ছবি: Samiul Haque Bhuyan · বান্দরবান")}</a></figcaption></figure></div>
  </div><div className="shell-inner hp-hero-bottom">{t("Real photographs · these animals are not adoption listings", "বাস্তব ছবি · এই প্রাণীগুলো দত্তকের বিজ্ঞাপন নয়")}</div></section>;
}

function AdoptionPreview() {
  const { t } = useLanguage();
  const feed = useRemote<AdoptionFeed>("/api/adoptions");
  const listings = feed.data?.listings ?? [];
  return <section className="hp-adoption" aria-labelledby="home-adoption-title"><div className="shell-inner">
    <div className="hp-section-heading"><div><p className="hp-section-label">{t("FREE REHOMING", "বিনামূল্যে নতুন ঘর")}</p><h2 id="home-adoption-title">{t("Meet the pets.", "পোষ্যদের দেখুন।")}</h2><p className="hp-section-intro">{t("Real approved posts appear first. Every rehoming on PawBangla is free.", "বাস্তব অনুমোদিত পোস্ট আগে দেখা যায়। PawBangla-তে নতুন ঘর দেওয়া বিনামূল্যে।")}</p></div><Link className="hp-text-link" href="/adopt">{t("Explore adoption", "দত্তক দেখুন")} <span aria-hidden="true">↗</span></Link></div>
    <p className="hp-live-label">{t("APPROVED COMMUNITY POSTS", "অনুমোদিত কমিউনিটি পোস্ট")}</p>
    {feed.state === "loading" && <div className="hp-feed-status"><Feedback kind="loading" message={t("Looking for approved pets…", "অনুমোদিত পোষ্যদের খোঁজা হচ্ছে…")} /></div>}
    {feed.state === "error" && <div className="hp-feed-status"><Feedback kind="error" message={feed.error} retry={feed.retry} /></div>}
    {feed.state === "success" && (listings.length ? <div className="hp-animal-grid">{listings.slice(0,3).map(pet => <Link className="hp-animal" href={`/adopt/${encodeURIComponent(pet.id)}`} key={pet.id}><img src={pet.photoUrl} alt={pet.petName} loading="lazy" /><span className="hp-animal-caption"><strong>{pet.petName}</strong><span>{pet.species} · {pet.area}</span></span></Link>)}</div> : <div className="hp-feed-status"><Feedback kind="empty" message={t("No approved pets are listed yet. The examples below show how this space will look.", "এখনও কোনো অনুমোদিত পোষ্য তালিকায় নেই। নিচের উদাহরণগুলো দেখায় এই অংশটি কেমন হবে।")} /></div>)}
    <DemoGallery compact />
    <div className="hp-adoption-after"><p>{t("Have a pet who needs a new home? Posts are reviewed before publication.", "আপনার পোষ্যের নতুন ঘর দরকার? প্রকাশের আগে পোস্ট পর্যালোচনা করা হয়।")}</p><Link href="/rehome" className="hp-text-link">{t("Rehome a pet", "পোষ্যকে নতুন ঘরে দিন")} <span aria-hidden="true">↗</span></Link></div>
  </div></section>;
}

function CareDiscovery() {
  const { t } = useLanguage();
  const directory = useRemote<{ listings: DirectoryEntry[] }>("/api/directory");
  const [division, setDivision] = useState("Chattogram");
  const listings = directory.data?.listings ?? [];
  const selectedCount = listings.filter(item => item.division === division).length;
  const selectedPlace = divisions.find(place => place.en === division);
  return <section className="hp-care" aria-labelledby="home-care-title"><div className="shell-inner hp-care-layout"><div className="hp-care-intro"><p className="hp-section-label">{t("LOCAL CARE", "কাছের সেবা")}</p><h2 id="home-care-title">{t("Care begins with a place to call.", "যত্নের শুরু হয় যোগাযোগের একটি ঠিকানা থেকে।")}</h2><p>{t("Find clinics and pet shops by division. Each listing shows its source; call ahead to confirm details.", "বিভাগ অনুযায়ী ক্লিনিক ও পোষ্য দোকান খুঁজুন। প্রতিটি তালিকায় উৎস দেখানো আছে; যাওয়ার আগে ফোন করে নিশ্চিত হন।")}</p></div><div className="hp-care-finder"><div className="hp-care-index-head"><span>{t("FIND CARE BY DIVISION", "বিভাগ অনুযায়ী সেবা খুঁজুন")}</span>{directory.state === "success" && <span>{listings.length} {t("sourced listings", "টি উৎসসহ তালিকা")}</span>}</div><label htmlFor="home-division">{t("Choose a division", "বিভাগ বেছে নিন")}</label><div className="hp-care-controls"><select id="home-division" value={division} onChange={event => setDivision(event.target.value)}>{divisions.map(place => <option value={place.en} key={place.en}>{t(place.en, place.bn)}</option>)}</select><Link className="hp-care-submit" href={`/find-care?division=${encodeURIComponent(division)}`}>{t("Find care", "সেবা খুঁজুন")} <span aria-hidden="true">↗</span></Link></div>
    {directory.state === "loading" && <p className="hp-care-state">{t("Checking directory coverage…", "তালিকার পরিসর যাচাই করা হচ্ছে…")}</p>}
    {directory.state === "error" && <div className="hp-care-state" role="status"><p>{t("Directory coverage is temporarily unavailable.", "সেবার তালিকা সাময়িকভাবে পাওয়া যাচ্ছে না।")}</p><button type="button" className="hp-light-link" onClick={directory.retry}>{t("Try again", "আবার চেষ্টা করুন")}</button></div>}
    {directory.state === "success" && <p className="hp-care-state" aria-live="polite">{selectedCount} {t("sourced listings in", "টি উৎসসহ তালিকা আছে")} {t(division, selectedPlace?.bn ?? division)}{t(". Availability is not guaranteed.", " বিভাগে। সেবা পাওয়ার নিশ্চয়তা নেই।")}</p>}
    <p className="hp-care-smallprint">{t("Search all eight divisions in the directory.", "সেবার তালিকায় আটটি বিভাগেই খুঁজুন।")} <Link href="/find-care">{t("Open full directory", "পুরো তালিকা খুলুন")} ↗</Link></p>
  </div></div></section>;
}

export default function Home() {
  const { t } = useLanguage();
  return <div className="home-page home-reimagined">
    <Hero />
    <div className="hp-mission"><div className="shell-inner"><strong>{t("A safer way to connect around animal care.", "প্রাণীদের যত্নে আরও নিরাপদ যোগাযোগ।")}</strong><span>{t("Browse approved posts, check sourced care listings, or share a report for human review.", "অনুমোদিত পোস্ট দেখুন, উৎসসহ সেবার তালিকা খুঁজুন, অথবা পর্যালোচনার জন্য প্রাণীর খবর জানান।")}</span></div></div>
    <AdoptionPreview />
    <CareDiscovery />
    <section className="hp-sos" aria-labelledby="home-sos-title"><div className="shell-inner hp-sos-layout"><div><p className="hp-section-label">{t("PET SOS", "পোষ্য SOS")}</p><h2 id="home-sos-title">{t("When a pet needs help, start with the facts.", "প্রাণীর সাহায্য দরকার হলে, সঠিক তথ্য দিয়ে শুরু করুন।")}</h2></div><div><p>{t("Share where and when you saw a lost, found or injured pet. Reports are reviewed before publication. For urgent medical care, contact a nearby vet first; PawBangla is not an emergency dispatch service.", "হারানো, পাওয়া বা আহত প্রাণীকে কোথায় ও কখন দেখেছেন জানান। প্রকাশের আগে খবর পর্যালোচনা করা হয়। জরুরি চিকিৎসায় আগে কাছের পশু চিকিৎসককে ফোন করুন; PawBangla জরুরি উদ্ধার সেবা নয়।")}</p><div className="hp-sos-actions"><Link className="button button-primary" href="/help">{t("View Pet SOS", "পোষ্য SOS দেখুন")}</Link><Link className="hp-text-link" href="/report-cat">{t("Report a pet", "প্রাণীর খবর জানান")} <span aria-hidden="true">↗</span></Link></div></div></div></section>
    <section className="hp-community" aria-labelledby="home-community-title"><div className="shell-inner hp-community-layout"><div className="hp-community-photo"><div className="hp-community-mosaic"><img className="hp-community-main" src="/editorial/owner-cat-jersey.jpg" width="851" height="1280" alt={t("Orange cat lounging on a sofa in a bright jersey", "রঙিন জামা পরে সোফায় বিশ্রাম নিচ্ছে কমলা বিড়াল")} loading="lazy" /><img className="hp-community-second" src="/editorial/owner-cat-pair.jpg" width="1260" height="1600" alt={t("Two cats sitting together at home in a printed photograph", "বাড়িতে পাশাপাশি বসে থাকা দুটি বিড়ালের ছাপা ছবি")} loading="lazy" /></div><span>{t("Everyday moments · not adoption listings", "প্রতিদিনের মুহূর্ত · দত্তকের বিজ্ঞাপন নয়")}</span></div><div className="hp-community-copy"><p className="hp-section-label">{t("PET COMMUNITY", "পোষ্য কমিউনিটি")}</p><h2 id="home-community-title">{t("Every pet has a story worth sharing.", "প্রতিটি পোষ্যের গল্প শোনার মতো।")}</h2><p>{t("Share a pet photo with permission and browse the community gallery. New photos are checked before they appear.", "অনুমতি নিয়ে পোষ্যের ছবি শেয়ার করুন এবং কমিউনিটির ছবি দেখুন। নতুন ছবি প্রকাশের আগে যাচাই করা হয়।")}</p><div className="hp-community-links"><Link className="hp-text-link" href="/community">{t("Visit the gallery", "ছবির গ্যালারি দেখুন")} <span aria-hidden="true">↗</span></Link><Link className="hp-text-link" href="/care">{t("Care information", "যত্নের তথ্য")} <span aria-hidden="true">↗</span></Link></div></div></div></section>
    <section className="hp-closing"><div className="shell-inner"><p>{t("Free rehoming. Human review. Clearer next steps.", "বিনামূল্যে নতুন ঘর। মানুষের পর্যালোচনা। পরের ধাপ পরিষ্কার।")}</p><Link href="/about">{t("About PawBangla", "PawBangla সম্পর্কে জানুন")} <span aria-hidden="true">↗</span></Link></div></section>
  </div>;
}
