import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Map, Boxes, Bell, Activity, ArrowRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthProvider";
import { useMyApiaries, useMyHives } from "@/hooks/use-beekeeper-data";
import { useQuery } from "@tanstack/react-query";
import { listUnreadAlerts } from "@/lib/firebase/repositories/monitoring";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { timeAgo, cn } from "@/lib/utils";
import { Reveal } from "@/components/common/reveal";
import { useCountUp } from "@/hooks/use-count-up";

export function BeekeeperOverview() {
  const { t } = useTranslation();
  const { profile } = useAuth();

  const apiaries = useMyApiaries(profile?.uid);
  const hives = useMyHives(profile?.uid);
  const alertsQ = useQuery({
    queryKey: ["beekeeper", "alerts", "unread", profile?.uid],
    queryFn: () => listUnreadAlerts(profile!.uid),
    enabled: !!profile,
  });

  const isLoading = apiaries.isLoading || hives.isLoading || alertsQ.isLoading;
  const alertCount = alertsQ.data?.length ?? 0;
  const apiaryCount = apiaries.data.length;
  const hiveCount = hives.data.length;

  return (
    <div className="space-y-6 animate-fade-in">
      <Reveal>
        <div>
          <h1 className="font-display text-2xl font-bold">{t("beekeeper.overview")}</h1>
          <p className="text-sm text-muted-foreground">
            {t("beekeeper.welcomeBack")}, {profile?.displayName ?? t("beekeeper.title")}.
          </p>
        </div>
      </Reveal>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatCard
              icon={Map}
              label={t("beekeeper.stats.apiaries")}
              value={apiaryCount}
              to="/beekeeper/apiaries"
            />
            <StatCard
              icon={Boxes}
              label={t("beekeeper.stats.hives")}
              value={hiveCount}
              to="/beekeeper/hives"
            />
            <StatCard
              icon={Bell}
              label={t("beekeeper.stats.activeAlerts")}
              value={alertCount}
              to="/beekeeper/alerts"
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Reveal delay={60}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Map className="h-5 w-5 text-honey-500" /> {t("beekeeper.apiaries")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {apiaries.data.length === 0 ? (
                <EmptyState
                  title={t("beekeeper.noApiaries")}
                  action={
                    <Button asChild size="sm">
                      <Link to="/beekeeper/apiaries">
                        {t("beekeeper.newApiary")} <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  }
                />
              ) : (
                <ul className="space-y-2">
                  {apiaries.data.slice(0, 5).map((a) => (
                    <li
                      key={a.id}
                      className="flex items-center justify-between rounded-md border border-border p-3 transition-colors hover:bg-accent/40"
                    >
                      <div className="min-w-0">
                        <p className="font-medium truncate">{a.name}</p>
                        <p className="text-xs text-muted-foreground">{a.location || a.country || "—"}</p>
                      </div>
                      <Badge variant="default">{a.country ?? "—"}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </Reveal>

        <Reveal delay={120}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-honey-500" /> {t("beekeeper.alerts")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(alertsQ.data ?? []).length === 0 ? (
                <EmptyState title={t("beekeeper.noAlerts")} icon={Activity} />
              ) : (
                <ul className="space-y-2">
                  {(alertsQ.data ?? []).slice(0, 5).map((alert) => (
                    <li
                      key={alert.id}
                      className="flex items-start justify-between rounded-md border border-border p-3"
                    >
                      <div className="min-w-0">
                        <p className="font-medium truncate">{alert.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {alert.type.replace(/_/g, " ")} · {timeAgo(alert.createdAt)}
                        </p>
                      </div>
                      <Badge
                        variant={
                          alert.severity === "CRITICAL"
                            ? "destructive"
                            : alert.severity === "WARNING"
                              ? "warning"
                              : "default"
                        }
                      >
                        {alert.severity}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </Reveal>
      </div>

      {/* Empty state for monitoring */}
      <Reveal delay={180}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-honey-500" /> {t("beekeeper.stats.latestReadings")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              title={t("beekeeper.noReadings")}
              description={t("beekeeper.noReadingsDescription")}
              icon={Activity}
              action={
                <Button asChild size="sm" variant="outline">
                  <Link to="/beekeeper/monitoring">
                    {t("beekeeper.monitoring")} <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              }
            />
          </CardContent>
        </Card>
      </Reveal>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  to,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  to: string;
}) {
  const { display, ref } = useCountUp(value);
  return (
    <Card className="group transition-all hover:shadow-md hover:-translate-y-0.5">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-1 font-display text-3xl font-bold tabular-nums" ref={ref as React.Ref<HTMLParagraphElement>}>
              {display}
            </p>
          </div>
          <Link
            to={to}
            className={cn(
              "rounded-lg bg-honey-500/10 p-2.5 text-honey-600 transition-colors",
              "hover:bg-honey-500/20",
            )}
            aria-label={label}
          >
            <Icon className="h-5 w-5" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
