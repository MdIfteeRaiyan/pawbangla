"use client";

import Link from "./link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LanguageProvider, useLanguage } from "./language";
import { useRemote } from "./api";
import type { Session } from "./types";

const primary = [
  { href: "/adopt", en: "Adopt", bn: "দত্তক" },
  { href: "/find-care", en: "Find care", bn: "সেবা খুঁজুন" },
  { href: "/help", en: "Pet SOS", bn: "পোষ্য SOS" },
  { href: "/community", en: "Community", bn: "কমিউনিটি" },
];

function Chrome({ children }: { children: React.ReactNode }) {
  const { language, setLanguage, t } = useLanguage();
  const pathname = usePathname();
  const activeFor = (href: string) => pathname === href || (href === "/adopt" && (pathname?.startsWith("/adopt/") || pathname === "/rehome")) || (href === "/help" && pathname === "/report-cat") || (href === "/community" && pathname === "/share-photo");
  const [menuOpen, setMenuOpen] = useState(false);
  const session = useRemote<Session>("/api/me");
  useEffect(() => { document.getElementById("main-content")?.focus({ preventScroll: true }); }, [pathname]);
  const accountHref = session.data?.authenticated ? "/account-setup" : `/login?return_to=${encodeURIComponent(pathname || "/")}`;
  return <>
    <a className="skip-link" href="#main-content">{t("Skip to content", "মূল অংশে যান")}</a>
    <header className="site-header"><div className="shell-inner header-row">
      <Link className="wordmark" href="/" aria-label="PawBangla home">Paw<span>Bangla</span><i aria-hidden="true">.</i></Link>
      <button type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen(value => !value)}>{menuOpen ? t("Close", "বন্ধ করুন") : t("Menu", "মেনু")}</button>
      <nav id="main-nav" className={`main-nav${menuOpen ? " nav-open" : ""}`} aria-label={t("Primary navigation", "প্রধান নেভিগেশন")} onClick={() => setMenuOpen(false)}>
        {primary.map(link => <Link key={link.href} href={link.href} aria-current={activeFor(link.href) ? "page" : undefined}>{t(link.en, link.bn)}</Link>)}
        <Link className="nav-extra" href="/care">{t("Care information", "যত্নের তথ্য")}</Link>
        <Link className="nav-extra" href="/my-posts">{t("My posts", "আমার পোস্ট")}</Link>
        <Link className="nav-extra" href="/about">{t("About", "সম্পর্কে")}</Link>
      </nav>
      <div className="header-actions"><button type="button" className="language-switch" onClick={() => setLanguage(language === "en" ? "bn" : "en")} aria-label={t("Switch to Bengali", "ইংরেজিতে দেখুন")}>{language === "en" ? "বাংলা" : "EN"}</button><Link href={accountHref} className="account-link">{session.state === "loading" ? t("Account", "অ্যাকাউন্ট") : session.data?.authenticated ? t("My account", "আমার অ্যাকাউন্ট") : t("Sign in", "সাইন ইন")}</Link></div>
    </div></header>
    <main id="main-content" className="site-main" tabIndex={-1}>{children}</main>
    <footer className="site-footer"><div className="shell-inner footer-layout"><div className="footer-identity"><Link href="/" className="footer-wordmark">PawBangla<span>.</span></Link><p>{t("A better life for animals begins with people close by.", "প্রাণীদের ভালো জীবন শুরু হয় কাছের মানুষের যত্নে।")}</p></div><div className="footer-links"><nav aria-label={t("Explore", "ঘুরে দেখুন")}><Link href="/adopt">{t("Adoption", "দত্তক")}</Link><Link href="/find-care">{t("Find care", "সেবা খুঁজুন")}</Link><Link href="/help">{t("Pet SOS", "পোষ্য SOS")}</Link><Link href="/community">{t("Community", "কমিউনিটি")}</Link></nav><nav aria-label={t("Information", "তথ্য")}><Link href="/about">{t("About", "সম্পর্কে")}</Link><Link href="/care">{t("Care information", "যত্নের তথ্য")}</Link><Link href="/privacy">{t("Privacy", "গোপনীয়তা" )}</Link><Link href="/terms">{t("Terms", "শর্তাবলি" )}</Link><Link href="/account-controls">{t("Delete my data", "আমার তথ্য মুছুন" )}</Link></nav></div></div><div className="shell-inner footer-bottom"><small>© {new Date().getFullYear()} PawBangla</small><span>{t("Made for animal care in Bangladesh.", "বাংলাদেশের প্রাণীদের যত্নে।")}</span></div></footer>
  </>;
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  return <LanguageProvider><Chrome>{children}</Chrome></LanguageProvider>;
}
