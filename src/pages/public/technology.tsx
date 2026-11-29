import { useTranslation } from "react-i18next";
import {
  Cpu,
  Thermometer,
  Cloud,
  Brain,
  BarChart3,
  Bell,
  Radio,
  Database,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/common/reveal";

export function TechnologyPage() {
  const { t } = useTranslation();

  // Architecture sections — text is fully translatable; the bodies live
  // in the locale files as tech.sections.* so Arabic and French get
  // natural copy instead of literal English strings.
  const sections = [
    { icon: Radio, title: t("tech.iotArch"), body: t("tech.sections.iotArch") },
    { icon: Thermometer, title: t("tech.sensors"), body: t("tech.sections.sensors") },
    { icon: Cpu, title: t("tech.acquisition"), body: t("tech.sections.acquisition") },
    { icon: Database, title: t("tech.cloud"), body: t("tech.sections.cloud") },
    { icon: Brain, title: t("tech.ai"), body: t("tech.sections.ai") },
    { icon: BarChart3, title: t("tech.monitoring"), body: t("tech.sections.monitoring") },
    { icon: Bell, title: t("tech.alerts"), body: t("tech.sections.alerts") },
    { icon: Cloud, title: t("tech.hosting"), body: t("tech.sections.hosting") },
  ];

  return (
    <div className="py-20 animate-fade-in">
      <div className="container-wide">
        <Reveal>
          <div className="mb-12 text-center">
            <Badge variant="honey" className="mb-3 animate-fade-in-scale">
              {t("tech.badge")}
            </Badge>
            <h1 className="font-display text-4xl font-bold md:text-5xl">{t("tech.title")}</h1>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">{t("tech.subtitle")}</p>
          </div>
        </Reveal>

        {/* Interactive architecture diagram */}
        <Reveal delay={80}>
          <div className="mb-16 rounded-2xl border border-border bg-card p-8 overflow-hidden relative">
            <div className="absolute inset-0 grid-hex opacity-20 pointer-events-none" />
            <p className="relative z-10 text-center text-sm font-semibold uppercase tracking-widest text-honey-600 mb-6">
              {t("tech.architecture")}
            </p>
            <div className="relative z-10 grid gap-4 md:grid-cols-5 items-center">
              <DiagramNode icon={Thermometer} title={t("tech.smartHive")} subtitle={t("tech.sensorsLabel")} tone="amber" />
              <Arrow />
              <DiagramNode icon={Radio} title={t("tech.iotDevice")} subtitle={t("tech.acquisition")} tone="navy" />
              <Arrow />
              <DiagramNode icon={Database} title={t("tech.cloudService")} subtitle={t("tech.storageLabel")} tone="navy" />
            </div>
            <div className="relative z-10 mt-6 grid gap-4 md:grid-cols-3">
              <DiagramNode icon={Brain} title={t("tech.analysis")} subtitle={t("tech.baselines")} tone="amber" />
              <DiagramNode icon={BarChart3} title={t("tech.dashboards")} subtitle={t("tech.visualisation")} tone="navy" />
              <DiagramNode icon={Bell} title={t("tech.alertsLabel")} subtitle={t("tech.notifications")} tone="amber" />
            </div>
          </div>
        </Reveal>

        <div className="grid gap-6 md:grid-cols-2">
          {sections.map((s, idx) => {
            const Icon = s.icon;
            return (
              <Reveal key={s.title} delay={idx * 60}>
                <Card className="card-lift h-full">
                  <CardContent className="p-8">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-honey-500/10 p-3 transition-transform group-hover:scale-110">
                        <Icon className="h-6 w-6 text-honey-600" />
                      </div>
                      <h2 className="font-display text-xl font-semibold">{s.title}</h2>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function DiagramNode({
  icon: Icon,
  title,
  subtitle,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  tone: "navy" | "amber";
}) {
  return (
    <div
      className={`rounded-xl border p-5 text-center transition-all hover:-translate-y-1 hover:shadow-md ${
        tone === "navy"
          ? "border-navy-200 bg-navy-50 dark:bg-navy-900/40 dark:border-navy-800"
          : "border-honey-200 bg-honey-50 dark:bg-honey-900/20 dark:border-honey-800"
      }`}
    >
      <Icon className="h-7 w-7 mx-auto text-honey-600" />
      <p className="mt-2 font-display text-sm font-semibold">{title}</p>
      <p className="text-xs text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function Arrow() {
  return (
    <div className="flex items-center justify-center" aria-hidden>
      <div className="h-px w-12 bg-honey-500/40" />
      <ArrowRight className="h-3 w-3 text-honey-500/60 rtl-flip" />
    </div>
  );
}
