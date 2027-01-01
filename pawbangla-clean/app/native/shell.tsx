"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LanguageProvider, useLanguage } from "./language";
import { useRemote } from "./api";
import type { Session } from "./types";

const links = [
  { href: "/", en: "Home", bn: "হোম" },
  { href: "/adopt", en: "Adoption", bn: "দত্তক" },
  { href: "/find-care", en: "Clinics & shops", bn: "ক্লিনিক ও দোকান" },
  { href: "/help", en: "Pet SOS", bn: "পোষ্য SOS" },
  { href: "/community", en: "Community", bn: "কমিউনিটি" },
  { href: "/care", en: "Care", bn: "যত্ন" },
  { href: "/my-posts", en: "My posts", bn: "আমার পোস্ট" },
];

function Chrome({ children }: { children: React.ReactNode }) {
  const { language, setLanguage, t } = useLanguage();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const session = useRemote<Session>("/api/me");
  useEffect(() => { document.getElementById("main-content")?.focus(); }, [pathname]);
  const accountHref = session.data?.authenticated ? "/account-setup.html" : `/login.html?return_to=${encodeURIComponent(pathname || "/")}`;
  return <>
    <a className="skip-link" href="#main-content">{t("Skip to content", "মূল অংশে যান")}</a>
    <header className="site-header">
      <div className="shell-inner header-row">
        <Link className="wordmark" href="/" aria-label="PawBangla home">PawBangla<span aria-hidden="true">.</span></Link>
        <button type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen(value => !value)}>{menuOpen ? t("Close", "বন্ধ করুন") : t("Menu", "মেনু")}</button>
        <nav id="main-nav" className={`main-nav${menuOpen ? " nav-open" : ""}`} aria-label={t("Primary navigation", "প্রধান নেভিগেশন")} onClick={() => setMenuOpen(false)}>
          {links.map(link => <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}>{t(link.en, link.bn)}</Link>)}
        </nav>
        <div className="header-actions">
          <button type="button" className="language-switch" onClick={() => setLanguage(language === "en" ? "bn" : "en")} aria-label={t("Switch to Bengali", "ইংরেজিতে দেখুন")}>{language === "en" ? "বাংলা" : "EN"}</button>
          <a href={accountHref} className="account-link">{session.state === "loading" ? t("Account", "অ্যাকাউন্ট") : session.data?.authenticated ? t("My account", "আমার অ্যাকাউন্ট") : t("Sign in", "সাইন ইন")}</a>
        </div>
      </div>
    </header>
    <main id="main-content" className="site-main" tabIndex={-1}>{children}</main>
    <footer className="site-footer"><div className="shell-inner footer-row"><div><strong>PawBangla</strong><p>{t("Free rehoming and animal care in Bangladesh.", "বাংলাদেশে বিনামূল্যে পোষ্যকে নতুন ঘর খুঁজে দেওয়া ও প্রাণীর যত্ন।")}</p></div><nav aria-label={t("Footer", "ফুটার")}><Link href="/about">{t("About", "সম্পর্কে")}</Link><a href="/privacy.html">{t("Privacy", "গোপনীয়তা")}</a><a href="/terms.html">{t("Terms", "শর্তাবলি")}</a><a href="/account.html">{t("Delete my data", "আমার তথ্য মুছুন")}</a></nav></div></footer>
  </>;
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  return <LanguageProvider><Chrome>{children}</Chrome></LanguageProvider>;
}
