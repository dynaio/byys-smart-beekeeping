// LocaleProvider — wraps i18next for language switching.
// Applies document direction and lang attribute dynamically.
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { PreferredLanguage } from "@/types";

interface LocaleContextValue {
  language: PreferredLanguage;
  setLanguage: (lng: PreferredLanguage) => void;
  isRTL: boolean;
}

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const language = (i18n.language?.split("-")[0] as PreferredLanguage) ?? "en";

  const setLanguage = useCallback(
    (lng: PreferredLanguage) => {
      void i18n.changeLanguage(lng);
    },
    [i18n],
  );

  // Apply document direction + lang attribute reactively.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    // Tag the body so CSS can target Arabic typography specifically.
    document.body.dataset.lang = language;
  }, [language]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      language,
      setLanguage,
      isRTL: language === "ar",
    }),
    [language, setLanguage],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}
