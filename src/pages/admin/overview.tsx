import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  UserCheck,
  Clock,
  Ban,
  Inbox,
  Mail,
  FileText,
  Activity,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";
import { listUsers, countByStatus } from "@/lib/firebase/repositories/users";
import { listMessages } from "@/lib/firebase/repositories/contact";
import { listSubscribers } from "@/lib/firebase/repositories/newsletter";
import { getPages } from "@/lib/firebase/repositories/cms";
import { listAuditLogs } from "@/lib/firebase/repositories/settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CardSkeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateShort, timeAgo } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  active: "#10b981",
  pending: "#f59e0b",
  suspended: "#ef4444",
  rejected: "#6b7280",
};

export function AdminOverview() {
  const { t } = useTranslation();

  const usersQ = useQuery({ queryKey: ["admin", "users"], queryFn: () => listUsers() });
  const messagesQ = useQuery({ queryKey: ["admin", "messages"], queryFn: () => listMessages() });
  const subscribersQ = useQuery({ queryKey: ["admin", "subscribers"], queryFn: () => listSubscribers() });
  const pagesQ = useQuery({ queryKey: ["admin", "pages"], queryFn: () => getPages() });
  const auditQ = useQuery({ queryKey: ["admin", "audit", "recent"], queryFn: () => listAuditLogs().then((l) => l.slice(0, 8)) });
  const statusQ = useQuery({ queryKey: ["admin", "status-counts"], queryFn: countByStatus });

  const isLoading = usersQ.isLoading || messagesQ.isLoading;

  // Build chart data from real Firestore records.
  const userTimeSeries = buildTimeSeries(usersQ.data ?? [], (u) => u.createdAt?.toDate()?.toISOString() ?? "");
  const messageTimeSeries = buildTimeSeries(messagesQ.data ?? [], (m) => m.createdAt?.toDate()?.toISOString() ?? "");
  const statusData = Object.entries(statusQ.data ?? {}).map(([name, value]) => ({ name, value }));

  const stats = [
    { label: t("admin.stats.totalUsers"), value: usersQ.data?.length ?? 0, icon: Users, tone: "navy" },
    { label: t("admin.stats.activeBeekeepers"), value: usersQ.data?.filter((u) => u.role === "beekeeper" && u.status === "active").length ?? 0, icon: UserCheck, tone: "emerald" },
    { label: t("admin.stats.pending"), value: usersQ.data?.filter((u) => u.status === "pending").length ?? 0, icon: Clock, tone: "amber" },
    { label: t("admin.stats.suspended"), value: usersQ.data?.filter((u) => u.status === "suspended").length ?? 0, icon: Ban, tone: "red" },
    { label: t("admin.stats.messages"), value: messagesQ.data?.length ?? 0, icon: Inbox, tone: "navy" },
    { label: t("admin.stats.subscribers"), value: subscribersQ.data?.length ?? 0, icon: Mail, tone: "emerald" },
    { label: t("admin.stats.pages"), value: pagesQ.data?.filter((p) => p.published).length ?? 0, icon: FileText, tone: "amber" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">{t("admin.overview")}</h1>
        <p className="text-sm text-muted-foreground">Real-time data from Firestore. No fabricated statistics.</p>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          : stats.map((s) => {
              const Icon = s.icon;
              return (
                <Card key={s.label}>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">{s.label}</p>
                        <p className="mt-1 font-display text-2xl font-bold">{s.value}</p>
                      </div>
                      <div className={`rounded-lg p-2.5 ${toneClass(s.tone)}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* User registration over time */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-honey-500" />
              User registrations over time
            </CardTitle>
          </CardHeader>
          <CardContent>
            {usersQ.isLoading ? (
              <CardSkeleton />
            ) : userTimeSeries.length === 0 ? (
              <EmptyState title="No data yet" />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={userTimeSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                  <Line type="monotone" dataKey="count" stroke="#eaa736" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Contact messages over time */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Inbox className="h-5 w-5 text-honey-500" />
              Contact messages over time
            </CardTitle>
          </CardHeader>
          <CardContent>
            {messagesQ.isLoading ? (
              <CardSkeleton />
            ) : messageTimeSeries.length === 0 ? (
              <EmptyState title="No messages yet" />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={messageTimeSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                  <Bar dataKey="count" fill="#274b85" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Status distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Account status distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {statusQ.isLoading ? (
              <CardSkeleton />
            ) : statusData.length === 0 ? (
              <EmptyState title="No users yet" />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}>
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name] ?? "#999"} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            {auditQ.isLoading ? (
              <CardSkeleton />
            ) : (auditQ.data ?? []).length === 0 ? (
              <EmptyState title="No activity yet" />
            ) : (
              <ul className="space-y-3">
                {(auditQ.data ?? []).map((log) => (
                  <li key={log.id} className="flex items-start gap-3 text-sm">
                    <div className="mt-1 h-2 w-2 rounded-full bg-honey-500" />
                    <div className="flex-1">
                      <p className="font-medium">{log.action.replace(/_/g, " ")}</p>
                      <p className="text-xs text-muted-foreground">
                        {log.actorEmail ?? log.actorUid} · {timeAgo(log.createdAt)}
                      </p>
                      {log.target && <p className="text-xs text-muted-foreground">→ {log.target}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function toneClass(tone: string): string {
  return {
    navy: "bg-navy-100 text-navy-700 dark:bg-navy-800 dark:text-navy-100",
    emerald: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    amber: "bg-honey-100 text-honey-700 dark:bg-honey-900/30 dark:text-honey-300",
    red: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  }[tone] ?? "bg-muted text-muted-foreground";
}

function buildTimeSeries<T>(items: T[], dateOf: (item: T) => string): Array<{ label: string; count: number }> {
  const buckets: Record<string, number> = {};
  for (const item of items) {
    const iso = dateOf(item);
    if (!iso) continue;
    const d = new Date(iso);
    const label = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    buckets[label] = (buckets[label] ?? 0) + 1;
  }
  return Object.entries(buckets)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-12)
    .map(([label, count]) => ({ label, count }));
}

export { formatDateShort };
