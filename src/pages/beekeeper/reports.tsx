import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { FileBarChart, Download, Filter } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import { downloadCSV } from "@/lib/utils";
import type { SensorMetric } from "@/types";

const METRIC_COLORS: Record<string, string> = {
  temperature_internal: "#eaa736",
  temperature_external: "#f59e0b",
  humidity_internal: "#3b82f6",
  humidity_external: "#60a5fa",
  weight: "#10b981",
  battery_level: "#a855f7",
  entrance_activity: "#ec4899",
  acoustic_index: "#06b6d4",
};

export function BeekeeperReports() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const [hiveId, setHiveId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const hivesQ = useQuery({
    queryKey: ["beekeeper", "hives", profile?.uid],
    queryFn: () => listMyHives(profile!.uid),
    enabled: !!profile,
  });

  if (hivesQ.data && hivesQ.data.length > 0 && !hiveId) {
    setTimeout(() => setHiveId(hivesQ.data[0].id), 0);
  }

  const readingsQ = useQuery({
    queryKey: ["beekeeper", "readings-report", profile?.uid, hiveId],
    queryFn: () => listReadingsForHive(profile!.uid, hiveId, 1000),
    enabled: !!profile && !!hiveId,
  });

  const filtered = useMemo(() => {
    let items = readingsQ.data ?? [];
    if (fromDate) {
      const from = new Date(fromDate).getTime();
      items = items.filter((r) => r.timestamp.toDate().getTime() >= from);
    }
    if (toDate) {
      const to = new Date(toDate).getTime() + 86400000; // include end day
      items = items.filter((r) => r.timestamp.toDate().getTime() <= to);
    }
    return items;
  }, [readingsQ.data, fromDate, toDate]);

  // Build per-metric chart data.
  const chartData = useMemo(() => {
    // Group by timestamp bucket (per reading), each reading is one metric value.
    // Build series: [{ time, [metric]: value }] across metrics.
    const byTime: Record<string, Record<string, number | string>> = {};
    for (const r of filtered) {
      const t = new Date(r.timestamp.toDate()).toLocaleString();
      if (!byTime[t]) byTime[t] = { time: t };
      byTime[t][r.metric] = r.value;
    }
    return Object.values(byTime).slice(-100);
  }, [filtered]);

  const onExport = () => {
    downloadCSV(
      `byys-readings-${hiveId}.csv`,
      filtered.map((r) => ({
        hiveId: r.hiveId,
        deviceId: r.deviceId,
        metric: r.metric,
        value: r.value,
        unit: r.unit,
        timestamp: r.timestamp.toDate().toISOString(),
      })),
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">{t("beekeeper.reports")}</h1>
          <p className="text-sm text-muted-foreground">Filter readings by date and hive. Export to CSV.</p>
        </div>
        <Button variant="outline" onClick={onExport} disabled={filtered.length === 0}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1"><Filter className="h-3 w-3" /> Hive</Label>
            <Select value={hiveId} onValueChange={setHiveId}>
              <SelectTrigger className="w-[200px]"><SelectValue placeholder="Select hive" /></SelectTrigger>
              <SelectContent>
                {(hivesQ.data ?? []).map((h) => <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>From</Label>
            <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>To</Label>
            <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {hivesQ.isLoading ? (
        <CardSkeleton />
      ) : (hivesQ.data ?? []).length === 0 ? (
        <EmptyState title={t("beekeeper.noHives")} icon={FileBarChart} />
      ) : !hiveId ? (
        <EmptyState title="Select a hive" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={t("beekeeper.noReadings")}
          description="No readings match the selected filters."
          icon={FileBarChart}
        />
      ) : (
        <Card>
          <CardHeader><CardTitle>Readings chart</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(v) => String(v).slice(11, 16)} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                <Legend />
                {Object.keys(METRIC_COLORS).map((metric) => (
                  <Line
                    key={metric}
                    type="monotone"
                    dataKey={metric}
                    stroke={METRIC_COLORS[metric as SensorMetric]}
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
