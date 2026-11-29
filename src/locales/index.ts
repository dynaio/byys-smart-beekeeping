// i18n setup — English, French, Arabic with RTL.
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import en from "@/locales/en";
import fr from "@/locales/fr";
import ar from "@/locales/ar";

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      fr: { translation: fr },
      ar: { translation: ar },
    },
    fallbackLng: "en",
    supportedLngs: ["en", "fr", "ar"],
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ["localStorage", "navigator"],
      lookupLocalStorage: "byys-lang",
      caches: ["localStorage"],
    },
    react: {
      // Re-render components that use useTranslation on language change.
      bindI18n: "languageChanged loaded",
      useSuspense: false,
    },
  });

// Apply document direction + lang attribute on language change.
// The LocaleProvider also reacts and updates the body data-lang
// attribute so CSS can swap typography.
const applyDir = (lng: string) => {
  if (typeof document === "undefined") return;
  const normalized = (lng || "en").split("-")[0];
  document.documentElement.lang = normalized;
  document.documentElement.dir = normalized === "ar" ? "rtl" : "ltr";
};
applyDir(i18n.language || "en");
i18n.on("languageChanged", applyDir);

export default i18n;
