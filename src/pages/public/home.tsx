import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  Activity,
  Cpu,
  Thermometer,
  Brain,
  AlertTriangle,
  BarChart3,
  ShieldCheck,
  Sprout,
  Users,
  Rocket,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function HomePage() {
  const { t } = useTranslation();
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden hero-gradient border-b border-border">
        <div className="absolute inset-0 grid-hex opacity-20" />
        <div className="container-wide relative z-10 py-24 md:py-32">
          <div className="max-w-3xl">
            <Badge variant="honey" className="mb-4">{t("home.heroEyebrow")}</Badge>
            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight md:text-5xl lg:text-6xl">
              {t("home.heroTitle")}
            </h1>
            <p className="mt-6 text-lg text-muted-foreground md:text-xl max-w-2xl">
              {t("home.heroSubtitle")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="xl">
                <Link to="/auth/register">
                  {t("home.heroCtaPrimary")} <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="xl" variant="outline">
                <Link to="/technology">{t("home.heroCtaSecondary")}</Link>
              </Button>
            </div>
          </div>

          {/* Stats / hero visual */}
          <div className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { icon: Activity, value: "Real-time", label: "Hive monitoring" },
              { icon: Cpu, value: "IoT", label: "Sensor integration" },
              { icon: Brain, value: "AI", label: "Anomaly analysis" },
              { icon: ShieldCheck, value: "Spark", label: "Firebase plan" },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <Card key={s.label} className="glass-card">
                  <CardContent className="p-5">
                    <Icon className="h-6 w-6 text-honey-500" />
                    <p className="mt-3 font-display text-xl font-bold">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Platform intro */}
      <section className="py-20">
        <div className="container-tight text-center">
          <h2 className="font-display text-3xl font-bold md:text-4xl">{t("home.introTitle")}</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">{t("home.introBody")}</p>
        </div>
      </section>

      {/* Core features */}
      <section className="bg-muted/40 border-y border-border py-20">
        <div className="container-wide">
          <div className="mb-12 text-center">
            <h2 className="font-display text-3xl font-bold md:text-4xl">{t("home.featuresTitle")}</h2>
            <p className="mt-3 text-muted-foreground">{t("home.featuresSubtitle")}</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Activity, title: "Smart hive monitoring", desc: "Continuous visibility into colony signals and environmental context." },
              { icon: Cpu, title: "IoT sensor integration", desc: "Designed to ingest temperature, humidity, weight, acoustics, and entrance activity data." },
              { icon: Thermometer, title: "Environmental monitoring", desc: "Track internal and external conditions that influence colony health." },
              { icon: Brain, title: "AI-powered analysis", desc: "Statistical baselines surface deviations before they become losses." },
              { icon: AlertTriangle, title: "Early anomaly detection", desc: "Receive alerts when readings deviate from expected ranges." },
              { icon: BarChart3, title: "Data-driven beekeeping", desc: "Translate raw signals into clear decisions through dashboards and reports." },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <Card key={f.title} className="transition-transform hover:-translate-y-1 hover:shadow-md">
                  <CardContent className="p-6">
                    <div className="rounded-lg bg-honey-500/10 p-3 w-fit">
                      <Icon className="h-6 w-6 text-honey-600" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold">{f.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="container-wide">
          <div className="mb-12 text-center">
            <h2 className="font-display text-3xl font-bold md:text-4xl">{t("home.howTitle")}</h2>
            <p className="mt-3 text-muted-foreground">{t("home.howSubtitle")}</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { step: "01", title: "Sensors capture data", desc: "Smart hive devices record temperature, humidity, weight, acoustics." },
              { step: "02", title: "Data flows to the cloud", desc: "Readings land in Firestore, scoped to each beekeeper's account." },
              { step: "03", title: "Analysis surfaces patterns", desc: "Statistical baselines flag deviations and rare events." },
              { step: "04", title: "Beekeepers act", desc: "Dashboards, alerts, and reports translate signals into decisions." },
            ].map((s, i) => (
              <div key={s.step} className="relative">
                <Card className="h-full">
                  <CardContent className="p-6">
                    <p className="font-display text-3xl font-bold text-honey-500/40">{s.step}</p>
                    <h3 className="mt-2 font-display font-semibold">{s.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
                  </CardContent>
                </Card>
                {i < 3 && (
                  <ArrowRight className="hidden lg:block absolute top-1/2 -right-3 h-5 w-5 text-honey-500/40 -translate-y-1/2" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech overview */}
      <section className="bg-navy-950 text-white py-20">
        <div className="container-wide">
          <div className="mb-12 text-center">
            <h2 className="font-display text-3xl font-bold md:text-4xl">{t("home.techTitle")}</h2>
            <p className="mt-3 text-navy-200">{t("home.techSubtitle")}</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { icon: Cpu, title: "IoT + Cloud", desc: "Modular sensor data flows into Firestore, protected by Security Rules." },
              { icon: Brain, title: "Analysis layer", desc: "Statistical thresholds and historical baselines surface anomalies." },
              { icon: ShieldCheck, title: "Spark-friendly", desc: "No Cloud Functions. No paid infrastructure. Pure client-side SPA." },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.title} className="rounded-xl border border-navy-800 bg-navy-900/50 p-6">
                  <Icon className="h-8 w-8 text-honey-400" />
                  <h3 className="mt-4 font-display text-lg font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm text-navy-200">{s.desc}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-10 text-center">
            <Button asChild variant="primary">
              <Link to="/technology">{t("home.heroCtaSecondary")} <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20">
        <div className="container-wide">
          <div className="mb-12 text-center">
            <h2 className="font-display text-3xl font-bold md:text-4xl">{t("home.benefitsTitle")}</h2>
            <p className="mt-3 text-muted-foreground">{t("home.benefitsSubtitle")}</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { icon: Sprout, title: "Healthier colonies", desc: "Early warnings on temperature, humidity, and weight anomalies reduce colony losses." },
              { icon: BarChart3, title: "Decisions grounded in data", desc: "Replace guesswork with consistent records and clear historical context." },
              { icon: Users, title: "Built for teams", desc: "Roles and permissions scale from solo beekeepers to organizations and researchers." },
              { icon: Rocket, title: "Future-ready", desc: "Designed to grow with new sensors, analysis methods, and predictive intelligence." },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="flex items-start gap-4 rounded-xl border border-border bg-card p-6">
                  <div className="rounded-lg bg-honey-500/10 p-3">
                    <Icon className="h-6 w-6 text-honey-600" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold">{b.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{b.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Vision & mission */}
      <section className="bg-muted/40 border-y border-border py-20">
        <div className="container-tight text-center">
          <h2 className="font-display text-3xl font-bold md:text-4xl">{t("home.visionTitle")}</h2>
          <p className="mt-3 text-muted-foreground">{t("home.visionSubtitle")}</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Card>
              <CardContent className="p-8">
                <h3 className="font-display text-xl font-semibold">Mission</h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  Give every beekeeper access to clear, data-driven insight into colony health, without requiring expensive infrastructure or specialised data science skills.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-8">
                <h3 className="font-display text-xl font-semibold">Vision</h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  A world where pollinator stewardship is grounded in evidence, where every colony benefits from modern monitoring, and where beekeeping knowledge is shared across communities.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container-tight">
          <div className="relative overflow-hidden rounded-2xl bg-navy-950 p-12 text-center text-white">
            <div className="absolute inset-0 grid-hex opacity-30" />
            <div className="relative z-10">
              <h2 className="font-display text-3xl font-bold md:text-4xl">{t("home.ctaTitle")}</h2>
              <p className="mt-3 text-navy-200">{t("home.ctaSubtitle")}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button asChild size="xl" variant="primary">
                  <Link to="/auth/register">{t("nav.getStarted")} <ArrowRight className="h-5 w-5" /></Link>
                </Button>
                <Button asChild size="xl" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                  <Link to="/contact">{t("nav.contact")}</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
