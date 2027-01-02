"use client";

import { useLanguage } from "./language";

export function Feedback({ kind, message, retry }: { kind: "loading" | "empty" | "error" | "success" | "info"; message: string; retry?: () => void }) {
  const { t, language } = useLanguage();
  const localized = kind === "error" && retry && language === "bn"
    ? /directory|clinic/i.test(message) ? "সেবার তালিকা এখন পাওয়া যাচ্ছে না। আবার চেষ্টা করুন।"
      : /SOS|alert|report/i.test(message) ? "পোষ্য SOS-এর তথ্য এখন পাওয়া যাচ্ছে না। আবার চেষ্টা করুন।"
      : /community|photo/i.test(message) ? "কমিউনিটির তথ্য এখন পাওয়া যাচ্ছে না। আবার চেষ্টা করুন।"
      : /adoption|rehom|pet|listing/i.test(message) ? "পোষ্যের তালিকা এখন পাওয়া যাচ্ছে না। আবার চেষ্টা করুন।"
      : "তথ্য এখন পাওয়া যাচ্ছে না। আবার চেষ্টা করুন।"
    : message;
  return <div className={`feedback feedback-${kind}`} role={kind === "error" ? "alert" : "status"} aria-live="polite">
    <span>{localized}</span>{retry && <button type="button" className="text-button" onClick={retry}>{t("Try again", "আবার চেষ্টা করুন")}</button>}
  </div>;
}
