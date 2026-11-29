import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Download, Mail } from "lucide-react";
import { listSubscribers, updateSubscriber } from "@/lib/firebase/repositories/newsletter";
import { toast } from "@/components/ui/toast";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import { formatDateShort, downloadCSV } from "@/lib/utils";
import type { SubscriberStatus } from "@/types";

export function AdminNewsletter() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<SubscriberStatus | "all">("all");

  const subsQ = useQuery({
    queryKey: ["admin", "subscribers", { statusFilter }],
    queryFn: () => listSubscribers({ status: statusFilter === "all" ? undefined : statusFilter }),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subsQ.data ?? [];
    return (subsQ.data ?? []).filter((s) => s.email.toLowerCase().includes(q));
  }, [subsQ.data, search]);

  const onToggle = async (id: string, current: SubscriberStatus) => {
    try {
      await updateSubscriber(id, { status: current === "SUBSCRIBED" ? "UNSUBSCRIBED" : "SUBSCRIBED" });
      toast({ title: "Status updated", variant: "success" });
      void queryClient.invalidateQueries({ queryKey: ["admin", "subscribers"] });
    } catch (err) {
      toast({ title: t("errors.generic"), variant: "error" });
    }
  };

  const onExport = () => {
    downloadCSV(
      "byys-subscribers.csv",
      filtered.map((s) => ({ email: s.email, status: s.status, source: s.source ?? "", createdAt: s.createdAt?.toDate().toISOString() ?? "" })),
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">{t("admin.newsletter")}</h1>
          <p className="text-sm text-muted-foreground">Manage newsletter subscribers and export to CSV.</p>
        </div>
        <Button variant="outline" onClick={onExport}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder={t("common.search")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as SubscriberStatus | "all")}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("common.all")}</SelectItem>
            <SelectItem value="SUBSCRIBED">Subscribed</SelectItem>
            <SelectItem value="UNSUBSCRIBED">Unsubscribed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {subsQ.isLoading ? (
            <div className="p-6 space-y-2">{Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}</div>
          ) : filtered.length === 0 ? (
            <div className="p-6"><EmptyState title="No subscribers" icon={Mail} /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/30 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Email</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                    <th className="px-4 py-3 text-left font-medium">Source</th>
                    <th className="px-4 py-3 text-left font-medium">Subscribed at</th>
                    <th className="px-4 py-3 text-right font-medium">{t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((s) => (
                    <tr key={s.id} className="hover:bg-muted/20">
                      <td className="px-4 py-3 font-medium">{s.email}</td>
                      <td className="px-4 py-3"><Badge variant={s.status === "SUBSCRIBED" ? "success" : "default"}>{s.status}</Badge></td>
                      <td className="px-4 py-3 text-muted-foreground">{s.source ?? "—"}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{formatDateShort(s.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="ghost" onClick={() => onToggle(s.id, s.status)}>
                          {s.status === "SUBSCRIBED" ? "Unsubscribe" : "Subscribe"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
