"use client";

import Link from "./native/link";
import { useLanguage } from "./native/language";

export default function Home() {
  const { t } = useLanguage();
  return <div className="shell-inner home-page">
    <section className="home-hero"><div><p className="eyebrow">PAWBANGLA · BANGLADESH</p><h1>{t("Care starts close to home.", "যত্নের শুরু আপনার কাছেই।")}</h1><p>{t("Find a loving home for a pet, discover local care, or help an animal in need.", "পোষা প্রাণীর জন্য নতুন ঘর খুঁজুন, কাছের সেবা দেখুন কিংবা বিপদে থাকা প্রাণীকে সাহায্য করুন।")}</p><div className="button-row"><Link className="button button-primary" href="/adopt">{t("Meet the pets", "পোষ্যদের দেখুন")}</Link><Link className="button button-secondary" href="/find-care">{t("Find pet care", "প্রাণীর সেবা খুঁজুন")}</Link></div></div><div className="hero-photo" role="img" aria-label={t("A cat and dog together", "একসঙ্গে একটি বিড়াল ও কুকুর")} /></section>
    <section className="home-paths"><h2>{t("What would you like to do?", "আপনি কী করতে চান?")}</h2><div className="path-grid"><Link href="/adopt"><strong>{t("Adopt a pet", "পোষ্য দত্তক নিন")}</strong><span>{t("Browse approved free rehoming posts.", "অনুমোদিত বিনামূল্যের পোস্ট দেখুন।")}</span></Link><Link href="/find-care"><strong>{t("Find a clinic or shop", "ক্লিনিক বা দোকান খুঁজুন")}</strong><span>{t("Search sourced listings across Bangladesh.", "বাংলাদেশের তালিকাভুক্ত সেবা খুঁজুন।")}</span></Link><Link href="/help"><strong>{t("Pet SOS", "পোষ্য SOS")}</strong><span>{t("See reviewed lost, found and injured pet reports.", "হারানো, পাওয়া ও আহত প্রাণীর পর্যালোচিত প্রতিবেদন দেখুন।")}</span></Link><Link href="/community"><strong>{t("Community photos", "কমিউনিটির ছবি")}</strong><span>{t("Enjoy approved photos shared by members.", "সদস্যদের অনুমোদিত ছবি দেখুন।")}</span></Link></div></section>
  </div>;
}
