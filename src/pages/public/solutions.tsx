import { useTranslation } from "react-i18next";
import { User, Building2, Users, Microscope } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export function SolutionsPage() {
  const { t } = useTranslation();
  const solutions = [
    {
      icon: User,
      title: t("solutions.individual"),
      desc: "Track your hives with a clean dashboard. Record apiaries, monitor signals when sensors are connected, and stay ahead of seasonal risks. BYYS scales from one hive to a few dozen without complexity.",
      features: ["Personal apiary management", "Hive lifecycle tracking", "Manual alert recording", "CSV export for personal records"],
    },
    {
      icon: Building2,
      title: t("solutions.professional"),
      desc: "For commercial apiaries, BYYS provides structured records per hive, prepared monitoring interfaces for future IoT integration, and clean reporting for compliance and operational reviews.",
      features: ["Multiple apiaries", "Hive assignment and status", "Per-hive sensor history", "Operational reports"],
    },
    {
      icon: Users,
      title: t("solutions.organizations"),
      desc: "Beekeeping organisations can use BYYS to manage member accounts, review registrations, and curate public content through the built-in CMS — all gated by role-based security rules.",
      features: ["Administrator dashboard", "Member approval workflow", "CMS for public content", "Audit logs of admin actions"],
    },
    {
      icon: Microscope,
      title: t("solutions.research"),
      desc: "Researchers can use BYYS as a structured data layer for pollinator studies. The clean Firestore schema and per-hive sensor reading format make downstream analysis straightforward.",
      features: ["Standardised sensor schema", "Append-only readings", "Multi-language interfaces", "Roadmap toward predictive intelligence"],
    },
  ];
  return (
    <div className="py-20">
      <div className="container-wide">
        <div className="mb-12 text-center">
          <h1 className="font-display text-4xl font-bold md:text-5xl">{t("solutions.title")}</h1>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">{t("solutions.subtitle")}</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {solutions.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.title} className="flex flex-col">
                <CardContent className="p-8 flex-1 flex flex-col">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-honey-500/10 p-3">
                      <Icon className="h-6 w-6 text-honey-600" />
                    </div>
                    <h2 className="font-display text-xl font-semibold">{s.title}</h2>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
                  <ul className="mt-4 space-y-2">
                    {s.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm">
                        <span className="h-1.5 w-1.5 rounded-full bg-honey-500" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>
        <div className="mt-12 text-center">
          <Button asChild size="xl">
            <Link to="/auth/register">{t("home.heroCtaPrimary")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
