"use client";

import Link from "./link";
import { AccountGate, PageIntro, SubmissionForm } from "./common";
import { useRemote } from "./api";
import { Feedback } from "./feedback";
import { useLanguage } from "./language";
import type { CommunityPost } from "./types";
import { ReportControl } from "./report";
import { CommunityExamples } from "./community-examples";

export function CommunityPage() {
  const { t } = useLanguage();
  const remote = useRemote<{ posts: CommunityPost[] }>("/api/community");
  return <div className="shell-inner content-page community-page"><PageIntro eyebrow={t("COMMUNITY", "কমিউনিটি")} title={t("Life with our pets.", "আমাদের পোষ্যদের সঙ্গে জীবন।")} description={t("Photos shared by members appear here after review.", "সদস্যদের শেয়ার করা ছবি পর্যালোচনার পর এখানে দেখা যায়।")} action={{ href: "/share-photo", label: t("Share a photo", "ছবি শেয়ার করুন") }} />{remote.state === "loading" && <Feedback kind="loading" message={t("Loading photos…", "ছবি আসছে…")} />}{remote.state === "error" && <Feedback kind="error" message={remote.error} retry={remote.retry} />}{remote.state === "success" && <section aria-label={t("Approved member photos", "অনুমোদিত সদস্যদের ছবি")}>{remote.data?.posts.length === 0 ? <p className="inline-empty" role="status">{t("No member photos have been approved yet. You can share the first one.", "এখনও সদস্যদের কোনো ছবি অনুমোদিত হয়নি। আপনি প্রথম ছবি শেয়ার করতে পারেন।")}</p> : <><p className="result-count" aria-live="polite">{remote.data?.posts.length ?? 0} {t("approved photos", "টি অনুমোদিত ছবি")}</p><div className="pet-grid">{remote.data?.posts.map(post => <article className="pet-card" key={post.id}><img src={post.photoUrl} alt={post.petName} loading="lazy" /><div><h2>{post.petName}</h2><p>{post.caption}</p><ReportControl targetType="community" targetId={post.id} targetLabel={post.petName} /></div></article>)}</div></>}</section>}<CommunityExamples /></div>;
}

export function SharePage() {
  const { t } = useLanguage();
  return <div className="shell-inner content-page narrow-page"><Link className="back-link" href="/community">← {t("Back to community", "কমিউনিটিতে ফিরুন")}</Link><PageIntro eyebrow={t("COMMUNITY", "কমিউনিটি")} title={t("Share a pet photo", "পোষ্যের ছবি শেয়ার করুন")} description={t("Only share a photo you have permission to post. Avoid personal details. A reviewer checks each submission.", "অনুমতি আছে এমন ছবিই শেয়ার করুন। ব্যক্তিগত তথ্য এড়িয়ে চলুন। প্রতিটি ছবি পর্যালোচনা করা হয়।")} /><AccountGate><SubmissionForm path="/api/community" submitLabel={t("Submit photo", "ছবি জমা দিন")}><label>{t("Pet name", "পোষ্যের নাম")}<input name="petName" required maxLength={40} /></label><label>{t("Caption (optional)", "বর্ণনা (ঐচ্ছিক)")}<textarea name="caption" maxLength={300} /></label><label>{t("Photo (JPEG or PNG, up to 5 MB)", "ছবি (JPEG বা PNG, সর্বোচ্চ ৫ MB)")}<input name="photo" type="file" accept="image/jpeg,image/png" required /></label><label className="check"><input type="checkbox" name="consent" value="yes" required />{t("I have permission to share this photo publicly.", "এই ছবি প্রকাশ্যে শেয়ার করার অনুমতি আমার আছে।")}</label></SubmissionForm></AccountGate></div>;
}
