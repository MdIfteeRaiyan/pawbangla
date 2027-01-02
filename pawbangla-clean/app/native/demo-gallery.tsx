"use client";

import Link from "./link";
import { demonstrationAnimals } from "./demo-animals";
import { useLanguage } from "./language";

export function DemoGallery({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();
  const animals = compact ? demonstrationAnimals.slice(0, 3) : demonstrationAnimals;
  return <section className={`demo-gallery${compact ? " demo-gallery-compact" : ""}`} aria-label={t("Demonstration animal profiles", "উদাহরণ প্রাণীর পরিচিতি")}>
    <div className="demo-gallery-heading"><div><p className="hp-section-label">{t("A LOOK AT WHAT'S POSSIBLE", "কেমন হতে পারে")}</p><h3>{t("Meet the example companions.", "উদাহরণ সঙ্গীদের দেখুন।")}</h3></div>{compact && <Link className="hp-text-link" href="/adopt#demonstration-gallery">{t("See all examples", "সব উদাহরণ দেখুন")} <span aria-hidden="true">↗</span></Link>}</div>
    <p className="demo-gallery-disclosure">{t("These are demonstration profiles. Names and ages are fictional; the real animals in these photographs are not listed for adoption. Browse approved posts above for available pets.", "এগুলো শুধু নমুনা পরিচিতি। নাম ও বয়স কাল্পনিক; ছবির বাস্তব প্রাণীগুলো দত্তকের জন্য তালিকাভুক্ত নয়। উপলব্ধ পোষ্য দেখতে ওপরের অনুমোদিত পোস্ট দেখুন।")}</p>
    <p className="demo-gallery-scroll-hint">{t("Swipe sideways to see more examples", "আরও উদাহরণ দেখতে পাশে সোয়াইপ করুন")}</p>
    <div className="demo-gallery-grid" tabIndex={0} aria-label={t("Example profiles; scroll horizontally to explore", "উদাহরণ পরিচিতি; আরও দেখতে পাশে স্ক্রল করুন")}>{animals.map(animal => <figure className="demo-gallery-item" key={animal.id}><img src={animal.image} alt={animal.alt} loading="lazy" /><figcaption><span className="demo-gallery-tag">{t("DEMO PROFILE", "নমুনা পরিচিতি")}</span><strong>{t(animal.name, animal.nameBn)}</strong><span>{t(animal.species, animal.speciesBn)} · {t(animal.age, animal.ageBn)}</span></figcaption></figure>)}</div>
  </section>;
}
