"use client";

import Link from "./native/link";
import { useRemote } from "./native/api";
import { Feedback } from "./native/feedback";
import { useLanguage } from "./native/language";
import type { AdoptionFeed, DirectoryEntry } from "./native/types";

const preview = [
  { image: "/editorial/preview-dog.jpg", en: "A neighborhood companion", bn: "পাড়ার এক সঙ্গী", kind: "Dog", kindBn: "কুকুর" },
  { image: "/editorial/preview-cat.jpg", en: "A curious house cat", bn: "কৌতূহলী ঘরের বিড়াল", kind: "Cat", kindBn: "বিড়াল" },
];
const divisions = [
  { value: "Chattogram", bn: "চট্টগ্রাম" }, { value: "Dhaka", bn: "ঢাকা" },
  { value: "Rajshahi", bn: "রাজশাহী" }, { value: "Khulna", bn: "খুলনা" },
  { value: "Sylhet", bn: "সিলেট" }, { value: "Rangpur", bn: "রংপুর" },
  { value: "Barishal", bn: "বরিশাল" }, { value: "Mymensingh", bn: "ময়মনসিংহ" },
];

function AdoptionPreview() {
  const { t } = useLanguage();
  const feed = useRemote<AdoptionFeed>("/api/adoptions");
  return <section className="hp-adoption" aria-labelledby="home-adoption-title"><div className="shell-inner">
    <div className="hp-section-heading"><div><p className="hp-section-label">{t("FREE REHOMING", "বিনামূল্যে নতুন ঘর")}</p><h2 id="home-adoption-title">{t("The next chapter starts with a hello.", "নতুন গল্পের শুরু একবার পরিচয়ে।")}</h2></div><Link className="hp-text-link" href="/adopt">{t("Explore adoption", "দত্তক দেখুন")} <span aria-hidden="true">↗</span></Link></div>
    {feed.state === "loading" && <div className="hp-feed-status"><Feedback kind="loading" message={t("Looking for approved pets…", "অনুমোদিত পোষ্যদের খোঁজা হচ্ছে…")} /></div>}
    {feed.state === "error" && <div className="hp-feed-status"><Feedback kind="error" message={feed.error} retry={feed.retry} /></div>}
    {feed.state === "success" && (feed.data?.listings.length ? <div className="hp-animal-grid">{feed.data.listings.slice(0,3).map(pet => <Link className="hp-animal" href={`/adopt/${encodeURIComponent(pet.id)}`} key={pet.id}><img src={pet.photoUrl} alt={pet.petName} loading="lazy" /><span className="hp-animal-caption"><strong>{pet.petName}</strong><span>{pet.species} · {pet.area}</span></span></Link>)}</div> : <><div className="hp-preview-note"><strong>{t("Illustrative preview", "উদাহরণ হিসেবে দেখানো")}</strong><span>{t("These animals are not available for adoption. Approved community posts will appear here when available.", "এই প্রাণীগুলো দত্তকের জন্য উপলব্ধ নয়। অনুমোদিত পোস্ট থাকলে এখানে দেখা যাবে।")}</span></div><div className="hp-animal-grid hp-demo-grid">{preview.map(pet => <figure className="hp-animal hp-demo-animal" key={pet.image}><img src={pet.image} alt={t(`Illustrative photograph of ${pet.kind.toLowerCase()}`, pet.kindBn + "-এর উদাহরণ ছবি")} loading="lazy" /><figcaption className="hp-animal-caption"><strong>{t(pet.en,pet.bn)}</strong><span>{t("Illustrative animal · not available", "উদাহরণ প্রাণী · উপলব্ধ নয়")}</span></figcaption></figure>)}</div></>)}
    <div className="hp-adoption-after"><p>{t("Every rehoming post is reviewed. Animals are never sold on PawBangla.", "প্রতিটি নতুন ঘরের পোস্ট পর্যালোচিত হয়। PawBangla-তে প্রাণী কেনাবেচা হয় না।")}</p><Link href="/rehome" className="hp-text-link">{t("Rehome a pet responsibly", "দায়িত্ব নিয়ে নতুন ঘর দিন")} <span aria-hidden="true">↗</span></Link></div>
  </div></section>;
}

function CareDiscovery() {
  const { t } = useLanguage();
  const directory = useRemote<{ listings: DirectoryEntry[] }>("/api/directory");
  return <section className="hp-care" aria-labelledby="home-care-title"><div className="shell-inner hp-care-layout"><div className="hp-care-intro"><p className="hp-section-label">{t("LOCAL CARE", "কাছের সেবা")}</p><h2 id="home-care-title">{t("Good care is closer when you know where to look.", "কোথায় খুঁজবেন জানলে যত্ন থাকে কাছেই।")}</h2><p>{t("Find clinics and pet shops by division. Check the source and call ahead before travelling.", "বিভাগ অনুযায়ী ক্লিনিক ও পোষ্য দোকান খুঁজুন। যাওয়ার আগে উৎস দেখুন ও ফোন করে নিশ্চিত হোন।")}</p><Link className="hp-light-link" href="/find-care">{t("Open the care directory", "সেবার তালিকা খুলুন")} <span aria-hidden="true">↗</span></Link></div><div className="hp-care-index"><div className="hp-care-index-head"><span>{t("Explore by division", "বিভাগ অনুযায়ী খুঁজুন")}</span>{directory.state === "success" && <span>{directory.data?.listings.length ?? 0} {t("sourced listings", "টি উৎসসহ তালিকা")}</span>}</div>{directory.state === "loading" && <p className="hp-care-state">{t("Loading directory coverage…", "সেবার তালিকা আসছে…")}</p>}{directory.state === "error" && <div className="hp-care-state"><p>{t("Directory coverage is temporarily unavailable.", "সেবার তালিকা সাময়িকভাবে পাওয়া যাচ্ছে না।")}</p><button className="hp-light-link" onClick={directory.retry}>{t("Try again", "আবার চেষ্টা করুন")}</button></div>}{directory.state === "success" && <div className="hp-division-list">{divisions.map(place => { const count = directory.data?.listings.filter(item => item.division === place.value).length ?? 0; return <Link key={place.value} href={`/find-care?division=${encodeURIComponent(place.value)}`}><span>{t(place.value, place.bn)}</span><span>{count} <span aria-hidden="true">↗</span></span></Link>; })}</div>}</div></div></section>;
}

export default function Home() {
  const { t } = useLanguage();
  return <div className="home-page home-reimagined">
    <section className="hp-hero" aria-labelledby="home-title"><img className="hp-hero-image" src="/editorial/home-cat.jpg" alt={t("Illustrative portrait of a tabby cat resting on a veranda", "বারান্দায় বিশ্রাম নেওয়া ডোরাকাটা বিড়ালের উদাহরণ ছবি")} fetchPriority="high" /><div className="hp-hero-shade" /><div className="shell-inner hp-hero-inner"><div className="hp-hero-copy"><p className="hp-hero-overline">{t("PawBangla · Bangladesh", "PawBangla · বাংলাদেশ")}</p><h1 id="home-title">{t("A place to", "সবার জন্য")} <em>{t("belong.", "একটি ঘর।")}</em></h1><p>{t("Free pet rehoming, local care and a community that looks out for animals.", "বিনামূল্যে পোষ্যকে নতুন ঘর দেওয়া, কাছের সেবা আর প্রাণীদের পাশে থাকা একটি কমিউনিটি।")}</p><div className="hp-hero-actions"><Link href="/adopt" className="hp-hero-primary">{t("Meet the pets", "পোষ্যদের দেখুন")} <span aria-hidden="true">↗</span></Link><Link href="/find-care" className="hp-hero-secondary">{t("Find local care", "কাছের সেবা খুঁজুন")} <span aria-hidden="true">↗</span></Link></div></div><p className="hp-photo-note">{t("Illustrative imagery · not an adoption listing", "উদাহরণ ছবি · দত্তকের বিজ্ঞাপন নয়")}</p></div></section>
    <section className="hp-intro shell-inner"><p>{t("A different kind of beginning", "এক নতুন শুরুর গল্প")}</p><div><h2>{t("The small acts of care can change everything.", "যত্নের ছোট কাজও বদলে দিতে পারে অনেক কিছু।")}</h2><p>{t("PawBangla helps people give pets a safe new home, discover nearby animal care and share reports when a pet needs help. The details matter, so we keep each path clear and honest.", "PawBangla মানুষকে পোষ্যের নিরাপদ নতুন ঘর খুঁজতে, কাছের প্রাণীসেবা জানতে এবং বিপদে পড়া প্রাণীর খবর জানাতে সাহায্য করে। প্রতিটি পথ সহজ ও পরিষ্কার রাখাই আমাদের লক্ষ্য।")}</p></div></section>
    <AdoptionPreview />
    <CareDiscovery />
    <section className="hp-sos" aria-labelledby="home-sos-title"><div className="shell-inner hp-sos-layout"><div><p className="hp-section-label">{t("WHEN AN ANIMAL NEEDS HELP", "প্রাণীর সাহায্য প্রয়োজন হলে")}</p><h2 id="home-sos-title">{t("See something. Help someone find them.", "খবর পেলে, পৌঁছে দিন সবার কাছে।")}</h2></div><div><p>{t("Lost, found and injured pet reports are reviewed before they appear. For urgent medical care, contact a nearby vet first; PawBangla is not an emergency dispatch service.", "হারানো, পাওয়া ও আহত প্রাণীর খবর প্রকাশের আগে পর্যালোচনা করা হয়। জরুরি চিকিৎসায় আগে কাছের পশু চিকিৎসককে ফোন করুন; PawBangla জরুরি উদ্ধার সেবা নয়।")}</p><div className="hp-sos-actions"><Link className="button button-primary" href="/help">{t("View Pet SOS", "পোষ্য SOS দেখুন")}</Link><Link className="hp-text-link" href="/report-cat">{t("Report a pet", "প্রাণীর খবর জানান")} <span aria-hidden="true">↗</span></Link></div></div></div></section>
    <section className="hp-community" aria-labelledby="home-community-title"><div className="shell-inner hp-community-layout"><div className="hp-community-photo"><img src="/editorial/preview-dog.jpg" alt={t("Illustrative portrait of a brown dog", "বাদামি কুকুরের উদাহরণ ছবি")} loading="lazy" /><span>{t("Illustrative imagery", "উদাহরণ ছবি")}</span></div><div className="hp-community-copy"><p className="hp-section-label">{t("A COMMUNITY THAT CARES", "যত্নশীল কমিউনিটি")}</p><h2 id="home-community-title">{t("There is room for every little story.", "প্রতিটি ছোট গল্পেরও জায়গা আছে।")}</h2><p>{t("Share a pet photo with permission, see what others have shared, or find practical care information as it becomes available.", "অনুমতি নিয়ে পোষ্যের ছবি শেয়ার করুন, অন্যদের ছবি দেখুন, আর প্রস্তুত হলে প্রাণীযত্নের তথ্য জানুন।")}</p><div className="hp-community-links"><Link className="hp-text-link" href="/community">{t("Explore the community", "কমিউনিটি দেখুন")} <span aria-hidden="true">↗</span></Link><Link className="hp-text-link" href="/care">{t("Care information", "যত্নের তথ্য")} <span aria-hidden="true">↗</span></Link></div></div></div></section>
    <section className="hp-closing"><div className="shell-inner"><p>{t("Free rehoming. Human review. Safer connections.", "বিনামূল্যে নতুন ঘর। মানুষের পর্যালোচনা। নিরাপদ যোগাযোগ।")}</p><Link href="/about">{t("Get to know PawBangla", "PawBangla সম্পর্কে জানুন")} <span aria-hidden="true">↗</span></Link></div></section>
  </div>;
}
