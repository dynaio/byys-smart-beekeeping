import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { ScrollText, Search } from "lucide-react";
import { listAuditLogs } from "@/lib/firebase/repositories/settings";
import type { AuditAction } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";

const ACTIONS: AuditAction[] = [
  "USER_APPROVED",
  "USER_REJECTED",
  "USER_SUSPENDED",
  "USER_REACTIVATED",
  "USER_UPDATED",
  "USER_ROLE_CHANGED",
  "PAGE_CREATED",
  "PAGE_UPDATED",
  "PAGE_PUBLISHED",
  "PAGE_DELETED",
  "FAQ_CREATED",
  "FAQ_UPDATED",
  "FAQ_DELETED",
  "MESSAGE_ARCHIVED",
  "MESSAGE_READ",
  "MESSAGE_DELETED",
  "SETTINGS_UPDATED",
  "MEDIA_CREATED",
  "MEDIA_UPDATED",
  "MEDIA_DELETED",
];

export function AdminAudit() {
  const { t } = useTranslation();
  const [actionFilter, setActionFilter] = useState<AuditAction | "all">("all");
  const [search, setSearch] = useState("");

  const auditQ = useQuery({
    queryKey: ["admin", "audit", { actionFilter }],
    queryFn: () => listAuditLogs(actionFilter === "all" ? undefined : actionFilter),
  });

  const filtered = (auditQ.data ?? []).filter((log) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      log.action.toLowerCase().includes(q) ||
      log.actorEmail?.toLowerCase().includes(q) ||
      log.target?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">{t("admin.audit")}</h1>
        <p className="text-sm text-muted-foreground">
          Append-only record of administrative actions. Entries cannot be edited or deleted through the UI.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder={t("common.search")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={actionFilter} onValueChange={(v) => setActionFilter(v as AuditAction | "all")}>
          <SelectTrigger className="w-[220px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("common.all")}</SelectItem>
            {ACTIONS.map((a) => (
              <SelectItem key={a} value={a}>{a.replace(/_/g, " ")}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {auditQ.isLoading ? (
        <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No audit entries" icon={ScrollText} />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/30 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Action</th>
                    <th className="px-4 py-3 text-left font-medium">Actor</th>
                    <th className="px-4 py-3 text-left font-medium">Target</th>
                    <th className="px-4 py-3 text-left font-medium">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((log) => (
                    <tr key={log.id} className="hover:bg-muted/20">
                      <td className="px-4 py-3"><Badge variant="honey">{log.action.replace(/_/g, " ")}</Badge></td>
                      <td className="px-4 py-3">{log.actorEmail || log.actorUid}</td>
                      <td className="px-4 py-3 text-muted-foreground">{log.target || "—"}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(log.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
