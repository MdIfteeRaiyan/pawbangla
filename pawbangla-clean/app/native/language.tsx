"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Language = "en" | "bn";
type LanguageContextValue = { language: Language; setLanguage: (value: Language) => void; t: (english: string, bengali: string) => string };
const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  useEffect(() => {
    const saved = localStorage.getItem("pawbangla-language");
    setLanguage(saved === "bn" || (saved !== "en" && navigator.language.toLowerCase().startsWith("bn")) ? "bn" : "en");
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem("pawbangla-language", language);
  }, [language]);
  return <LanguageContext.Provider value={{ language, setLanguage, t: (en, bn) => language === "bn" ? bn : en }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("LanguageProvider is required");
  return value;
}
