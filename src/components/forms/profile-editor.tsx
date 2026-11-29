import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { profileSchema, type ProfileInput } from "@/lib/validation";
import { updateMyProfile } from "@/lib/firebase/repositories/users";
import { useAuth } from "@/contexts/AuthProvider";
import { toast } from "@/components/ui/toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Reveal } from "@/components/common/reveal";

/**
 * Profile editor.
 *
 * Only the editable, user-appropriate profile fields are shown here.
 * Sensitive account-management information (UID, role, status, email,
 * email-verified flag) is intentionally NOT displayed in this UI — those
 * values are protected by the cloud service security rules and are not
 * surfaced to ordinary users.
 */
export function ProfileEditor() {
  const { t } = useTranslation();
  const { profile, refresh } = useAuth();
  const { language } = useLocale();
  const [saving, setSaving] = useState(false);

  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: profile?.displayName ?? "",
      phone: profile?.phone ?? "",
      organization: profile?.organization ?? "",
      country: profile?.country ?? "",
      preferredLanguage: profile?.preferredLanguage ?? "en",
    },
  });

  const onSubmit = async (values: ProfileInput) => {
    if (!profile) return;
    setSaving(true);
    try {
      await updateMyProfile(profile.uid, values);
      await refresh();
      toast({ title: t("common.save"), variant: "success" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.generic");
      toast({ title: t("errors.generic"), description: msg, variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (!profile) return null;

  return (
    <div className="space-y-6 animate-fade-in">
      <Reveal>
        <div>
          <h1 className="font-display text-2xl font-bold">{t("beekeeper.profile")}</h1>
          <p className="text-sm text-muted-foreground">{t("profile.subtitle")}</p>
        </div>
      </Reveal>

      <Reveal delay={80}>
        <Card>
          <CardHeader>
            <CardTitle>{t("profile.personalInfo")}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="displayName">{t("auth.displayName")}</Label>
                <Input
                  id="displayName"
                  autoComplete="name"
                  autoCapitalize="words"
                  maxLength={100}
                  {...form.register("displayName")}
                />
                {form.formState.errors.displayName && (
                  <p className="text-xs text-destructive">{form.formState.errors.displayName.message}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="phone">{t("auth.phone")}</Label>
                  <Input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    maxLength={40}
                    {...form.register("phone")}
                  />
                  {form.formState.errors.phone && (
                    <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="organization">{t("auth.organization")}</Label>
                  <Input
                    id="organization"
                    autoComplete="organization"
                    maxLength={120}
                    {...form.register("organization")}
                  />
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
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="preferredLanguage">{t("auth.preferredLanguage")}</Label>
                  <Select
                    value={form.watch("preferredLanguage")}
                    onValueChange={(v) =>
                      form.setValue("preferredLanguage", v as "en" | "fr" | "ar", {
                        shouldValidate: true,
                      })
                    }
                  >
                    <SelectTrigger id="preferredLanguage">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">{t("language.en")}</SelectItem>
                      <SelectItem value="fr">{t("language.fr")}</SelectItem>
                      <SelectItem value="ar">{t("language.ar")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={saving}>
                  <Save className="h-4 w-4" /> {saving ? t("common.sending") : t("common.save")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </Reveal>
    </div>
  );
}
