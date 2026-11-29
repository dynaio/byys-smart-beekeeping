import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Lock, User, Database, KeyRound, FileCheck, ShieldCheck, Mail } from "lucide-react";
import { Reveal } from "@/components/common/reveal";

export function PrivacyPage() {
  const { t } = useTranslation();

  // Body text comes from the locale files so every language gets a
  // natural, professionally-worded policy. The user-facing copy refers
  // only to "the cloud service" — internal infrastructure names are not
  // surfaced to ordinary users.
  const sections = [
    { icon: Database, title: t("privacy.collected"), body: t("privacy.bodies.collected") },
    { icon: User, title: t("privacy.account"), body: t("privacy.bodies.account") },
    { icon: Database, title: t("privacy.storage"), body: t("privacy.bodies.storage") },
    { icon: KeyRound, title: t("privacy.auth"), body: t("privacy.bodies.auth") },
    { icon: FileCheck, title: t("privacy.rights"), body: t("privacy.bodies.rights") },
    { icon: ShieldCheck, title: t("privacy.security"), body: t("privacy.bodies.security") },
    { icon: Mail, title: t("privacy.contactInfo"), body: t("privacy.bodies.contactInfo") },
  ];

  return (
    <div className="py-20 animate-fade-in">
      <div className="container-tight">
        <Reveal>
          <div className="mb-10 text-center">
            <div className="mx-auto w-fit rounded-full bg-honey-500/10 p-3">
              <Lock className="h-7 w-7 text-honey-600" />
            </div>
            <h1 className="mt-4 font-display text-4xl font-bold md:text-5xl">{t("privacy.title")}</h1>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">{t("privacy.intro")}</p>
          </div>
        </Reveal>

        <div className="space-y-6">
          {sections.map((s, idx) => {
            const Icon = s.icon;
            return (
              <Reveal key={s.title} delay={idx * 50}>
                <Card className="card-lift">
                  <CardContent className="p-8">
                    <div className="flex items-start gap-4">
                      <div className="rounded-lg bg-honey-500/10 p-3 shrink-0">
                        <Icon className="h-6 w-6 text-honey-600" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-display text-xl font-semibold">{s.title}</h2>
                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                          {s.body}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>

        <p className="mt-10 text-xs text-muted-foreground text-center">
          {t("privacy.editableNote")}
        </p>
      </div>
    </div>
  );
}
