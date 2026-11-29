import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Activity, Thermometer, Droplet, Weight, Battery, AudioLines } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useAuth } from "@/contexts/AuthProvider";
import { listMyHives } from "@/lib/firebase/repositories/hives";
import { listReadingsForHive } from "@/lib/firebase/repositories/monitoring";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import type { SensorMetric } from "@/types";

const METRIC_META: Record<SensorMetric, { label: string; unit: string; color: string; icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }> }> = {
  temperature_internal: { label: "Internal temperature", unit: "°C", color: "#eaa736", icon: Thermometer },
  temperature_external: { label: "External temperature", unit: "°C", color: "#f59e0b", icon: Thermometer },
  humidity_internal: { label: "Internal humidity", unit: "%", color: "#3b82f6", icon: Droplet },
  humidity_external: { label: "External humidity", unit: "%", color: "#60a5fa", icon: Droplet },
  weight: { label: "Weight", unit: "kg", color: "#10b981", icon: Weight },
  battery_level: { label: "Battery", unit: "%", color: "#a855f7", icon: Battery },
  entrance_activity: { label: "Entrance activity", unit: "events", color: "#ec4899", icon: Activity },
  acoustic_index: { label: "Acoustic index", unit: "dB", color: "#06b6d4", icon: AudioLines },
};

const METRICS: SensorMetric[] = Object.keys(METRIC_META) as SensorMetric[];

export function BeekeeperMonitoring() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const [selectedHiveId, setSelectedHiveId] = useState<string>("");

  const hivesQ = useQuery({
    queryKey: ["beekeeper", "hives", profile?.uid],
    queryFn: () => listMyHives(profile!.uid),
    enabled: !!profile,
  });

  // Auto-select first hive when loaded.
  if (hivesQ.data && hivesQ.data.length > 0 && !selectedHiveId) {
    setTimeout(() => setSelectedHiveId(hivesQ.data[0].id), 0);
  }

  const readingsQ = useQuery({
    queryKey: ["beekeeper", "readings", profile?.uid, selectedHiveId],
    queryFn: () => listReadingsForHive(profile!.uid, selectedHiveId, 500),
    enabled: !!profile && !!selectedHiveId,
  });

  const chartData = useMemo(() => {
    const readings = readingsQ.data ?? [];
    if (readings.length === 0) return {} as Record<string, Array<{ time: string; value: number }>>;
    // Group by metric, sort by time ascending.
    const byMetric: Record<string, Array<{ time: string; value: number }>> = {};
    for (const r of readings) {
      const key = r.metric;
      if (!byMetric[key]) byMetric[key] = [];
      byMetric[key].push({ time: new Date(r.timestamp.toDate()).toLocaleString(), value: r.value });
    }
    return byMetric;
  }, [readingsQ.data]);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">{t("beekeeper.monitoring")}</h1>
          <p className="text-sm text-muted-foreground">Sensor readings per hive. No fabricated data.</p>
        </div>
        {hivesQ.data && hivesQ.data.length > 0 && (
          <Select value={selectedHiveId} onValueChange={setSelectedHiveId}>
            <SelectTrigger className="w-[240px]"><SelectValue placeholder="Select hive" /></SelectTrigger>
            <SelectContent>
              {hivesQ.data.map((h) => <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </div>

      {hivesQ.isLoading ? (
        <CardSkeleton />
      ) : (hivesQ.data ?? []).length === 0 ? (
        <EmptyState title={t("beekeeper.noHives")} icon={Activity} />
      ) : !selectedHiveId ? (
        <EmptyState title="Select a hive" description="Pick a hive to view its monitoring data." />
      ) : readingsQ.isLoading ? (
        <CardSkeleton />
      ) : (readingsQ.data ?? []).length === 0 ? (
        <EmptyState
          title={t("beekeeper.noReadings")}
          description="When an IoT device is connected, sensor readings will appear here."
          icon={Activity}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {METRICS.map((metric) => {
            const meta = METRIC_META[metric];
            const data = chartData[metric] ?? [];
            if (data.length === 0) return null;
            const Icon = meta.icon;
            return (
              <Card key={metric}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Icon className="h-5 w-5" style={{ color: meta.color }} />
                    {meta.label}
                    <span className="text-xs text-muted-foreground">({meta.unit})</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(v) => String(v).slice(11, 16)} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                      <Legend />
                      <Line type="monotone" dataKey="value" name={meta.label} stroke={meta.color} strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
