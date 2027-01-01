"use client";

import Link from "next/link";
import { Feedback } from "./feedback";
import { PageIntro } from "./common";
import { useLanguage } from "./language";

export function SimplePage({ space }: { space: string }) {
  const { t } = useLanguage();
  if (space === "care") return <div className="shell-inner content-page narrow-page"><PageIntro eyebrow={t("PET CARE", "পোষ্য যত্ন")} title={t("Care information is being prepared.", "যত্নের তথ্য প্রস্তুত হচ্ছে।")} description={t("We are preparing reviewed guides. For a sick or injured animal, contact a veterinarian directly.", "পর্যালোচিত নির্দেশিকা তৈরি হচ্ছে। অসুস্থ বা আহত প্রাণীর জন্য সরাসরি পশু চিকিৎসকের সঙ্গে যোগাযোগ করুন।")} /><Link className="button button-secondary" href="/find-care">{t("Find a clinic", "ক্লিনিক খুঁজুন")}</Link></div>;
  if (space === "verify-adopter") return <div className="shell-inner content-page narrow-page"><PageIntro eyebrow={t("IDENTITY", "পরিচয়")} title={t("New identity checks are paused.", "নতুন পরিচয় যাচাই বন্ধ আছে।")} description={t("Please do not share identity documents with anyone claiming to represent PawBangla. We will explain the process here before reopening it.", "PawBangla-এর প্রতিনিধি পরিচয়ে কারও সঙ্গে পরিচয়পত্র শেয়ার করবেন না। সেবা চালুর আগে এখানে প্রক্রিয়া জানানো হবে।")} /><Feedback kind="info" message={t("Existing verified members can continue to use their approved access.", "আগে যাচাই হওয়া সদস্যরা অনুমোদিত সুবিধা ব্যবহার করতে পারবেন।")} /></div>;
  return <div className="shell-inner content-page narrow-page"><PageIntro eyebrow={t("ABOUT", "সম্পর্কে")} title={t("A kinder home starts close by.", "আরও যত্নশীল ঘরের শুরু কাছেই।")} description={t("PawBangla connects people in Bangladesh for free pet rehoming, local care and reviewed community reports. Listings and reports are user supplied; always confirm details directly and meet safely.", "PawBangla বাংলাদেশের মানুষকে বিনামূল্যে পোষ্যকে নতুন ঘর দেওয়া, স্থানীয় সেবা ও পর্যালোচিত প্রতিবেদন দিয়ে যুক্ত করে। তালিকা ও প্রতিবেদন ব্যবহারকারীদের দেওয়া; তথ্য নিজে যাচাই করুন এবং নিরাপদে দেখা করুন।")} /></div>;
}
