import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { getSiteSettings, saveSiteSettings } from "@/lib/firebase/repositories/settings";
import { logAction } from "@/lib/firebase/repositories/settings";
import { useAuth } from "@/contexts/AuthProvider";
import { toast } from "@/components/ui/toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { SiteSettings } from "@/types";

export function AdminSettings() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<SiteSettings | null>(null);

  const settingsQ = useQuery({ queryKey: ["admin", "settings"], queryFn: getSiteSettings });

  useEffect(() => {
    if (settingsQ.data) setForm(settingsQ.data);
  }, [settingsQ.data]);

  const save = async () => {
    if (!form || !profile) return;
    try {
      await saveSiteSettings(form);
      await logAction({ actorUid: profile.uid, actorEmail: profile.email, action: "SETTINGS_UPDATED" });
      toast({ title: "Settings saved", variant: "success" });
      void queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.generic");
      toast({ title: t("errors.generic"), description: msg, variant: "error" });
    }
  };

  if (settingsQ.isLoading || !form) {
    return <CardSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">{t("admin.settings")}</h1>
        <p className="text-sm text-muted-foreground">Manage site name, branding, contact, and SEO.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Branding</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Site name</Label>
              <Input value={form.siteName} onChange={(e) => setForm({ ...form, siteName: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Logo URL</Label>
              <Input value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Contact email</Label>
              <Input type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Default language</Label>
              <Select value={form.defaultLanguage} onValueChange={(v) => setForm({ ...form, defaultLanguage: v as "en" | "fr" | "ar" })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="fr">French</SelectItem>
                  <SelectItem value="ar">Arabic</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>SEO</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>SEO title</Label>
              <Input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>SEO description</Label>
              <Textarea rows={3} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Footer text</Label>
              <Textarea rows={3} value={form.footerText} onChange={(e) => setForm({ ...form, footerText: e.target.value })} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Social links</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {(["twitter", "linkedin", "github", "instagram"] as const).map((key) => (
              <div key={key} className="space-y-1.5">
                <Label className="capitalize">{key}</Label>
                <Input
                  value={form.socialLinks?.[key] ?? ""}
                  onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, [key]: e.target.value } })}
                  placeholder={`https://${key}.com/...`}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={save} size="lg">
          <Save className="h-4 w-4" /> {t("common.save")}
        </Button>
      </div>
    </div>
  );
}
