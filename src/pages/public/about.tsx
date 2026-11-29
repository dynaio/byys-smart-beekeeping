import { useTranslation } from "react-i18next";
import { Target, Eye, Flag, Lightbulb, Leaf, Globe2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function AboutPage() {
  const { t } = useTranslation();
  const sections = [
    { icon: Flag, title: t("about.overview"), body: "BYYS is a smart beekeeping platform that brings precision agriculture principles to pollinator stewardship. It unifies IoT sensor data, environmental context, and analytical tooling into a single workspace for beekeepers, researchers, and organisations. The project is designed to operate on the Firebase Spark (free) plan, proving that meaningful beekeeping intelligence does not require expensive infrastructure." },
    { icon: Target, title: t("about.mission"), body: "To give every beekeeper — from solo hobbyists to professional apiaries — access to clear, data-driven insight into colony health, without requiring expensive hardware contracts or specialised data-science skills." },
    { icon: Eye, title: t("about.vision"), body: "A world where pollinator stewardship is grounded in evidence, where every colony benefits from modern monitoring, and where beekeeping knowledge is shared across communities, languages, and regions." },
    { icon: Lightbulb, title: t("about.objectives"), body: "Build a reliable, secure, multi-lingual platform for hive monitoring. Establish a clean data layer ready for future IoT integration. Provide clear dashboards and reports. Maintain strict role-based access control. Stay within the Spark plan. Offer English, French, and Arabic interfaces with full RTL support." },
    { icon: Globe2, title: t("about.innovation"), body: "BYYS treats beekeeping intelligence as a software and design problem first. Instead of locking users into proprietary hardware, the platform exposes a clean Firestore schema and a repository pattern that can accept readings from any compatible device. AI is approached honestly: statistical baselines and rule-based anomaly detection today, with a path toward predictive intelligence as the dataset grows." },
    { icon: Leaf, title: t("about.environment"), body: "Healthier pollinator populations support food security, biodiversity, and resilient ecosystems. BYYS supports beekeepers in reducing colony losses, which in turn supports wild plant reproduction and agricultural productivity. The platform itself runs on lightweight, free-tier infrastructure, keeping its own carbon footprint minimal." },
    { icon: Flag, title: t("about.longTerm"), body: "Long-term, BYYS aims to become a shared knowledge layer for pollinator health across regions: aggregating anonymised trend data, supporting research, and helping policy-makers understand colony dynamics at scale. The roadmap includes predictive intelligence, multi-language expansion, and integration with environmental datasets." },
  ];
  return (
    <div className="py-20">
      <div className="container-wide">
        <div className="mb-12 text-center">
          <h1 className="font-display text-4xl font-bold md:text-5xl">{t("about.title")}</h1>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">{t("home.introBody")}</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {sections.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.title} className="h-full">
                <CardContent className="p-8">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-honey-500/10 p-3">
                      <Icon className="h-6 w-6 text-honey-600" />
                    </div>
                    <h2 className="font-display text-xl font-semibold">{s.title}</h2>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
