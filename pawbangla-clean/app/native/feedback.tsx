"use client";

import { useLanguage } from "./language";

export function Feedback({ kind, message, retry }: { kind: "loading" | "empty" | "error" | "success" | "info"; message: string; retry?: () => void }) {
  const { t } = useLanguage();
  return <div className={`feedback feedback-${kind}`} role={kind === "error" ? "alert" : "status"} aria-live="polite">
    <span>{message}</span>{retry && <button type="button" className="text-button" onClick={retry}>{t("Try again", "আবার চেষ্টা করুন")}</button>}
  </div>;
}
