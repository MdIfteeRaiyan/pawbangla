"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";

type Language = "en" | "bn";
type LanguageContextValue = { language: Language; setLanguage: (value: Language) => void; t: (english: string, bengali: string) => string };
const LanguageContext = createContext<LanguageContextValue | null>(null);
const key = "pawbangla-language";
const eventName = "pawbangla-language-change";
function getLanguage(): Language {
  const saved = localStorage.getItem(key);
  return saved === "bn" || (saved !== "en" && navigator.language.toLowerCase().startsWith("bn")) ? "bn" : "en";
}
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(eventName, callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener(eventName, callback); };
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(subscribe, getLanguage, () => "en" as Language);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const setLanguage = (value: Language) => { localStorage.setItem(key, value); window.dispatchEvent(new Event(eventName)); };
  return <LanguageContext.Provider value={{ language, setLanguage, t: (en, bn) => language === "bn" ? bn : en }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("LanguageProvider is required");
  return value;
}
