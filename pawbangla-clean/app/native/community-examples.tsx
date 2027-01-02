"use client";

import { useLanguage } from "./language";

const photographs = [
  { src: "/editorial/owner-cats-resting.jpg", width: 1400, height: 788, en: "Two orange cats resting together", bn: "পাশাপাশি বিশ্রাম নিচ্ছে দুটি কমলা বিড়াল" },
  { src: "/editorial/owner-cat-cushion.jpg", width: 1050, height: 1400, en: "An orange and white cat beside a soft toy", bn: "নরম খেলনার পাশে কমলা-সাদা বিড়াল" },
  { src: "/editorial/owner-cats-together.jpg", width: 1400, height: 1050, en: "Two orange cats sitting together at home", bn: "বাড়িতে পাশাপাশি বসে আছে দুটি কমলা বিড়াল" },
  { src: "/editorial/owner-cats-chair.jpg", width: 834, height: 626, en: "Two orange cats sharing a chair", bn: "একটি চেয়ারে পাশাপাশি দুটি কমলা বিড়াল" },
  { src: "/editorial/owner-kitten-standing.jpg", width: 1280, height: 960, en: "An orange and white kitten standing on a bed", bn: "বিছানায় দাঁড়িয়ে আছে কমলা-সাদা বিড়ালছানা" },
  { src: "/editorial/owner-kitten-window.jpg", width: 1280, height: 960, en: "An orange and white kitten by a window", bn: "জানালার পাশে কমলা-সাদা বিড়ালছানা" },
] as const;

export function CommunityExamples() {
  const { t } = useLanguage();
  return <section className="community-examples" aria-labelledby="community-examples-title">
    <div className="community-examples-heading"><h2 id="community-examples-title">{t("A glimpse of the gallery", "গ্যালারির একটি ঝলক")}</h2><p>{t("Photographs shared by the project owner to show how the gallery can feel. These are examples, not member posts or pets offered for adoption.", "গ্যালারি কেমন হতে পারে তা দেখাতে প্রকল্পের মালিকের দেওয়া ছবি। এগুলো নমুনা, সদস্যদের পোস্ট বা দত্তকের জন্য পোষ্য নয়।")}</p></div>
    <div className="community-examples-grid">{photographs.map(photo => <figure key={photo.src}><img src={photo.src} width={photo.width} height={photo.height} alt={t(photo.en, photo.bn)} loading="lazy" /></figure>)}</div>
  </section>;
}
