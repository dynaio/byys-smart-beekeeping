import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { registerSchema, type RegisterInput } from "@/lib/validation";
import { registerBeekeeper } from "@/lib/firebase/auth";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COUNTRIES } from "@/lib/utils/countries";
import { useLocale } from "@/contexts/LocaleProvider";

export function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { language } = useLocale();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      displayName: "",
      email: "",
      password: "",
      confirmPassword: "",
      phone: "",
      organization: "",
      country: "",
      preferredLanguage: language,
      terms: false as unknown as true,
    },
  });

  const onSubmit = async (values: RegisterInput) => {
    setSubmitting(true);
    try {
      await registerBeekeeper({
        displayName: values.displayName,
        email: values.email,
        password: values.password,
        phone: values.phone,
        organization: values.organization,
        country: values.country,
        preferredLanguage: values.preferredLanguage,
      });
      toast({
        title: t("auth.verifyEmailTitle"),
        description: t("auth.checkInbox"),
        variant: "success",
      });
      navigate("/auth/verify-email");
    } catch (err) {
      const code = (err as { code?: string })?.code ?? "errors.generic";
      const message = t(`errors.firebase.${code}`, { defaultValue: t("errors.generic") });
      toast({ title: t("errors.generic"), description: message, variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold">{t("auth.registerTitle")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("auth.registerSubtitle")}</p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate autoComplete="on">
        <div className="space-y-1.5">
          <Label htmlFor="displayName">{t("auth.displayName")}</Label>
          <Input id="displayName" autoComplete="name" autoCapitalize="words" maxLength={100} spellCheck={false} {...form.register("displayName")} />
          {form.formState.errors.displayName && <p className="text-xs text-destructive">{form.formState.errors.displayName.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">{t("auth.email")}</Label>
          <Input id="email" type="email" inputMode="email" autoComplete="email" maxLength={254} spellCheck={false} {...form.register("email")} />
          {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="password">{t("auth.password")}</Label>
            <Input id="password" type="password" autoComplete="new-password" maxLength={256} {...form.register("password")} />
            {form.formState.errors.password && <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">{t("auth.confirmPassword")}</Label>
            <Input id="confirmPassword" type="password" autoComplete="new-password" maxLength={256} {...form.register("confirmPassword")} />
            {form.formState.errors.confirmPassword && <p className="text-xs text-destructive">{form.formState.errors.confirmPassword.message}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="phone">{t("auth.phone")} <span className="text-xs text-muted-foreground">({t("common.optional")})</span></Label>
            <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} {...form.register("phone")} />
            {form.formState.errors.phone && <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="organization">{t("auth.organization")} <span className="text-xs text-muted-foreground">({t("common.optional")})</span></Label>
            <Input id="organization" autoComplete="organization" maxLength={120} {...form.register("organization")} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="country">{t("auth.country")}</Label>
            <Select
              value={form.watch("country")}
              onValueChange={(v) => form.setValue("country", v, { shouldValidate: true })}
            >
              <SelectTrigger id="country">
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                {COUNTRIES.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c[language] ?? c.en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.country && <p className="text-xs text-destructive">{form.formState.errors.country.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="preferredLanguage">{t("auth.preferredLanguage")}</Label>
            <Select
              value={form.watch("preferredLanguage")}
              onValueChange={(v) => form.setValue("preferredLanguage", v as "en" | "fr" | "ar", { shouldValidate: true })}
            >
              <SelectTrigger id="preferredLanguage">
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">{t("language.en")}</SelectItem>
                <SelectItem value="fr">{t("language.fr")}</SelectItem>
                <SelectItem value="ar">{t("language.ar")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <input
            id="terms"
            type="checkbox"
            className="mt-1 h-4 w-4 rounded border-input"
            {...form.register("terms")}
          />
          <Label htmlFor="terms" className="text-sm font-normal leading-snug">
            {t("auth.terms")}
          </Label>
        </div>
        {form.formState.errors.terms && <p className="text-xs text-destructive">{form.formState.errors.terms.message}</p>}

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? t("common.sending") : (
            <>
              <UserPlus className="h-4 w-4" /> {t("auth.registerCta")}
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("auth.haveAccount")}{" "}
        <Link to="/auth/sign-in" className="font-semibold text-honey-600 hover:underline">
          {t("auth.signInCta")}
        </Link>
      </p>
    </div>
  );
}
