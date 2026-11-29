import { Globe } from "lucide-react";
import { useLocale } from "@/contexts/LocaleProvider";
import { useTranslation } from "react-i18next";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import type { PreferredLanguage } from "@/types";

export function LanguageSwitcher() {
  const { language, setLanguage } = useLocale();
  const { t } = useTranslation();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          <Globe className="h-4 w-4" />
          <span className="uppercase text-xs font-semibold">{language}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setLanguage("en" as PreferredLanguage)} className={language === "en" ? "bg-accent" : ""}>
          {t("language.en")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage("fr" as PreferredLanguage)} className={language === "fr" ? "bg-accent" : ""}>
          {t("language.fr")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage("ar" as PreferredLanguage)} className={language === "ar" ? "bg-accent" : ""}>
          {t("language.ar")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
