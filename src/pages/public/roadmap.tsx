import { useTranslation } from "react-i18next";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type PhaseStatus = "done" | "in-progress" | "planned";

export function RoadmapPage() {
  const { t } = useTranslation();
  const phases: Array<{ key: string; title: string; status: PhaseStatus; items: string[] }> = [
    {
      key: "foundation",
      title: t("roadmap.foundation"),
      status: "done",
      items: [
        "React + Vite + TypeScript foundation",
        "Firebase Auth + Firestore integration",
        "Role-based security rules",
        "Public website + CMS",
      ],
    },
    {
      key: "iot",
      title: t("roadmap.iot"),
      status: "in-progress",
      items: [
        "Sensor readings schema (finalised)",
        "Repository layer for readings (ready)",
        "Monitoring dashboard (ready)",
        "Hardware partner integration (open)",
      ],
    },
    {
      key: "monitoring",
      title: t("roadmap.monitoring"),
      status: "in-progress",
      items: [
        "Per-hive monitoring charts",
        "Date range filters",
        "CSV export",
        "Alert schema + UI",
      ],
    },
    {
      key: "ai",
      title: t("roadmap.ai"),
      status: "planned",
      items: [
        "Statistical baselines per hive",
        "Threshold-based anomaly alerts",
        "Seasonal context",
        "Pattern library",
      ],
    },
    {
      key: "predictive",
      title: t("roadmap.predictive"),
      status: "planned",
      items: [
        "Swarming risk indicators",
        "Colony strength estimation",
        "Predictive maintenance",
        "Anonymised cross-hive trends",
      ],
    },
    {
      key: "expansion",
      title: t("roadmap.expansion"),
      status: "planned",
      items: [
        "Additional languages",
        "Researcher role",
        "Public dataset contributions",
        "Integration with environmental data",
      ],
    },
  ];
  return (
    <div className="py-20">
      <div className="container-wide">
        <div className="mb-12 text-center">
          <h1 className="font-display text-4xl font-bold md:text-5xl">{t("roadmap.title")}</h1>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">{t("roadmap.subtitle")}</p>
        </div>

        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-border md:-translate-x-1/2" />

          <div className="space-y-8">
            {phases.map((phase, i) => {
              const isDone = phase.status === "done";
              const isInProgress = phase.status === "in-progress";
              const Icon = isDone ? CheckCircle2 : isInProgress ? Clock : Circle;
              const iconColor = isDone ? "text-emerald-500" : isInProgress ? "text-honey-500" : "text-muted-foreground";
              const statusBadge = isDone ? "success" : isInProgress ? "honey" : "outline";
              const statusLabel = isDone ? "Shipped" : isInProgress ? "In progress" : "Planned";

              return (
                <div key={phase.key} className={`relative flex items-start gap-6 md:gap-0 ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}>
                  <div className="absolute left-4 md:left-1/2 z-10 -translate-x-1/2 mt-2">
                    <div className="rounded-full bg-background p-1 shadow-sm border border-border">
                      <Icon className={`h-5 w-5 ${iconColor}`} />
                    </div>
                  </div>

                  <div className="ml-12 md:ml-0 md:w-1/2 md:px-8">
                    <Card className={i % 2 === 0 ? "" : "md:mt-0"}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-display text-lg font-semibold">{phase.title}</h2>
                          <Badge variant={statusBadge as "success" | "honey" | "outline"}>{statusLabel}</Badge>
                        </div>
                        <ul className="mt-3 space-y-2">
                          {phase.items.map((item) => (
                            <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                              <span className={`h-1.5 w-1.5 rounded-full ${iconColor.replace("text-", "bg-")}`} />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>
                  <div className="hidden md:block md:w-1/2" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
