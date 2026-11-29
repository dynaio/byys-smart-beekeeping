// Country list used by registration and profile.
export const COUNTRIES: Array<{ code: string; en: string; fr: string; ar: string }> = [
  { code: "DZ", en: "Algeria", fr: "Algérie", ar: "الجزائر" },
  { code: "MA", en: "Morocco", fr: "Maroc", ar: "المغرب" },
  { code: "TN", en: "Tunisia", fr: "Tunisie", ar: "تونس" },
  { code: "EG", en: "Egypt", fr: "Égypte", ar: "مصر" },
  { code: "SA", en: "Saudi Arabia", fr: "Arabie saoudite", ar: "السعودية" },
  { code: "AE", en: "United Arab Emirates", fr: "Émirats arabes unis", ar: "الإمارات" },
  { code: "FR", en: "France", fr: "France", ar: "فرنسا" },
  { code: "ES", en: "Spain", fr: "Espagne", ar: "إسبانيا" },
  { code: "IT", en: "Italy", fr: "Italie", ar: "إيطاليا" },
  { code: "PT", en: "Portugal", fr: "Portugal", ar: "البرتغال" },
  { code: "DE", en: "Germany", fr: "Allemagne", ar: "ألمانيا" },
  { code: "GB", en: "United Kingdom", fr: "Royaume-Uni", ar: "المملكة المتحدة" },
  { code: "US", en: "United States", fr: "États-Unis", ar: "الولايات المتحدة" },
  { code: "CA", en: "Canada", fr: "Canada", ar: "كندا" },
  { code: "TR", en: "Turkey", fr: "Turquie", ar: "تركيا" },
  { code: "JO", en: "Jordan", fr: "Jordanie", ar: "الأردن" },
  { code: "LB", en: "Lebanon", fr: "Liban", ar: "لبنان" },
  { code: "LY", en: "Libya", fr: "Libye", ar: "ليبيا" },
  { code: "SD", en: "Sudan", fr: "Soudan", ar: "السودان" },
  { code: "ML", en: "Mali", fr: "Mali", ar: "مالي" },
  { code: "SN", en: "Senegal", fr: "Sénégal", ar: "السنغال" },
  { code: "NG", en: "Nigeria", fr: "Nigéria", ar: "نيجيريا" },
  { code: "KE", en: "Kenya", fr: "Kenya", ar: "كينيا" },
  { code: "ZA", en: "South Africa", fr: "Afrique du Sud", ar: "جنوب أفريقيا" },
  { code: "OTHER", en: "Other / Other country", fr: "Autre / Autre pays", ar: "أخرى / دولة أخرى" },
];

export function countryLabel(code: string, lang: "en" | "fr" | "ar"): string {
  const found = COUNTRIES.find((c) => c.code === code);
  if (!found) return code;
  return found[lang] ?? found.en;
}
