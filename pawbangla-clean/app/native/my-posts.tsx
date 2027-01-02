"use client";

import { AccountGate, PageIntro } from "./common";
import { useRemote } from "./api";
import { Feedback } from "./feedback";
import { useLanguage } from "./language";
import Link from "./link";

type OwnPost = { id: string; petName?: string; catDescription?: string; type?: string; status: string; createdAt: number };
function OwnList({ path, title }: { path: string; title: string }) {
  const { t } = useLanguage();
  const remote = useRemote<{ posts?: OwnPost[]; reports?: OwnPost[] }>(path);
  const posts = remote.data?.posts ?? remote.data?.reports ?? [];
  const statusLabel = (status: string) => ({ pending: t("Pending review", "পর্যালোচনার অপেক্ষায়"), approved: t("Approved", "অনুমোদিত"), rejected: t("Rejected", "প্রত্যাখ্যাত"), hidden: t("Hidden", "লুকানো"), resolved: t("Resolved", "সমাধান হয়েছে"), escalated: t("Under further review", "আরও পর্যালোচনায়") } as Record<string,string>)[status] ?? status;
  return <section className="own-list"><h2>{title}</h2>{remote.state === "loading" && <Feedback kind="loading" message={t("Loading…", "তথ্য আসছে…")} />}{remote.state === "error" && <Feedback kind="error" message={remote.error} retry={remote.retry} />}{remote.state === "success" && (posts.length ? <ul>{posts.map(post => <li key={post.id}><strong>{post.petName || post.catDescription || post.type}</strong><span>{statusLabel(post.status)}</span></li>)}</ul> : <Feedback kind="empty" message={t("No submissions yet.", "এখনও কিছু জমা দেওয়া হয়নি।")} />)}</section>;
}
export function MyPostsPage() {
  const { t } = useLanguage();
  return <div className="shell-inner content-page"><PageIntro eyebrow={t("YOUR ACTIVITY", "আপনার কার্যক্রম")} title={t("Your submissions", "আপনার জমা দেওয়া তথ্য")} description={t("Follow the review status of your rehoming posts, photos and Pet SOS reports.", "আপনার পোষ্য, ছবি ও SOS প্রতিবেদনের পর্যালোচনার অবস্থা দেখুন।")} /><AccountGate><div className="own-grid"><OwnList path="/api/adoptions/mine" title={t("Rehoming", "নতুন ঘর")} /><OwnList path="/api/community/mine" title={t("Photos", "ছবি")} /><OwnList path="/api/cat-alerts/mine" title={t("Pet SOS", "পোষ্য SOS")} /></div><div className="editorial-actions own-actions"><Link className="under-link" href="/adopt">{t("Browse pets", "পোষ্য দেখুন")} ↗</Link><Link className="under-link" href="/account-setup">{t("My account", "আমার অ্যাকাউন্ট")} ↗</Link></div></AccountGate></div>;
}
