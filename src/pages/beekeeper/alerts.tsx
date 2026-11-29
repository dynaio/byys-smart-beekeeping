import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Bell, Plus, Trash2, CheckCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthProvider";
import { listMyAlerts, createAlert, updateAlert, deleteAlert } from "@/lib/firebase/repositories/monitoring";
import { listMyHives } from "@/lib/firebase/repositories/hives";
import { toast } from "@/components/ui/toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import { timeAgo } from "@/lib/utils";
import type { Alert, AlertType, AlertSeverity } from "@/types";

const ALERT_TYPES: AlertType[] = ["TEMPERATURE_ANOMALY", "HUMIDITY_ANOMALY", "WEIGHT_ANOMALY", "BATTERY_WARNING", "DEVICE_OFFLINE", "MANUAL"];
const SEVERITIES: AlertSeverity[] = ["INFO", "WARNING", "CRITICAL"];

const alertFormSchema = z.object({
  hiveId: z.string().min(1),
  type: z.enum(["TEMPERATURE_ANOMALY", "HUMIDITY_ANOMALY", "WEIGHT_ANOMALY", "BATTERY_WARNING", "DEVICE_OFFLINE", "MANUAL"]),
  severity: z.enum(["INFO", "WARNING", "CRITICAL"]),
  title: z.string().min(3).max(200),
  description: z.string().max(2000).optional(),
});
type AlertForm = z.infer<typeof alertFormSchema>;

export function BeekeeperAlerts() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Partial<Alert> | null>(null);

  const alertsQ = useQuery({
    queryKey: ["beekeeper", "alerts", profile?.uid],
    queryFn: () => listMyAlerts(profile!.uid),
    enabled: !!profile,
  });
  const hivesQ = useQuery({
    queryKey: ["beekeeper", "hives", profile?.uid],
    queryFn: () => listMyHives(profile!.uid),
    enabled: !!profile,
  });

  const form = useForm<AlertForm>({
    resolver: zodResolver(alertFormSchema),
    defaultValues: { hiveId: "", type: "MANUAL", severity: "INFO", title: "", description: "" },
  });

  const openCreate = () => {
    form.reset({ hiveId: hivesQ.data?.[0]?.id ?? "", type: "MANUAL", severity: "INFO", title: "", description: "" });
    setEditing({});
  };

  const onSubmit = async (values: AlertForm) => {
    if (!profile) return;
    try {
      await createAlert(profile.uid, { ...values, read: false });
      toast({ title: "Alert recorded", variant: "success" });
      void queryClient.invalidateQueries({ queryKey: ["beekeeper", "alerts", profile.uid] });
      setEditing(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.generic");
      toast({ title: t("errors.generic"), description: msg, variant: "error" });
    }
  };

  const markRead = async (a: Alert) => {
    if (!profile) return;
    try {
      await updateAlert(a.id, { read: true });
      void queryClient.invalidateQueries({ queryKey: ["beekeeper", "alerts", profile.uid] });
    } catch (err) {
      toast({ title: t("errors.generic"), variant: "error" });
    }
  };

  const onDelete = async (a: Alert) => {
    if (!profile) return;
    if (!confirm("Delete this alert?")) return;
    try {
      await deleteAlert(a.id);
      toast({ title: "Alert deleted", variant: "success" });
      void queryClient.invalidateQueries({ queryKey: ["beekeeper", "alerts", profile.uid] });
    } catch (err) {
      toast({ title: t("errors.generic"), variant: "error" });
    }
  };

  const hiveName = (id: string) => hivesQ.data?.find((h) => h.id === id)?.name ?? "Unknown hive";

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">{t("beekeeper.alerts")}</h1>
          <p className="text-sm text-muted-foreground">
            Structured alert system. Manual alerts today; automatic real-time detection is a future capability.
          </p>
        </div>
        <Button onClick={openCreate} disabled={(hivesQ.data ?? []).length === 0}>
          <Plus className="h-4 w-4" /> {t("beekeeper.newAlert")}
        </Button>
      </div>

      {alertsQ.isLoading ? (
        <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : (alertsQ.data ?? []).length === 0 ? (
        <EmptyState title={t("beekeeper.noAlerts")} icon={Bell} />
      ) : (
        <div className="space-y-3">
          {(alertsQ.data ?? []).map((a) => (
            <Card key={a.id} className={a.read ? "" : "border-honey-300"}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant={a.severity === "CRITICAL" ? "destructive" : a.severity === "WARNING" ? "warning" : "default"}>
                        {a.severity}
                      </Badge>
                      <Badge variant="honey">{a.type.replace(/_/g, " ")}</Badge>
                      {!a.read && <Badge variant="outline">Unread</Badge>}
                    </div>
                    <p className="mt-2 font-medium">{a.title}</p>
                    {a.description && <p className="mt-1 text-sm text-muted-foreground">{a.description}</p>}
                    <p className="mt-2 text-xs text-muted-foreground">
                      {hiveName(a.hiveId)} · {timeAgo(a.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1">
                    {!a.read && (
                      <Button size="icon" variant="ghost" onClick={() => markRead(a)} title="Mark as read">
                        <CheckCheck className="h-4 w-4" />
                      </Button>
                    )}
                    <Button size="icon" variant="ghost" onClick={() => onDelete(a)} title="Delete">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("beekeeper.newAlert")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Hive</Label>
              <Select value={form.watch("hiveId")} onValueChange={(v) => form.setValue("hiveId", v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue placeholder="Select hive" /></SelectTrigger>
                <SelectContent>
                  {(hivesQ.data ?? []).map((h) => <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>)}
                </SelectContent>
              </Select>
              {form.formState.errors.hiveId && <p className="text-xs text-destructive">{form.formState.errors.hiveId.message}</p>}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={form.watch("type")} onValueChange={(v) => form.setValue("type", v as AlertType)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ALERT_TYPES.map((tp) => <SelectItem key={tp} value={tp}>{tp.replace(/_/g, " ")}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Severity</Label>
                <Select value={form.watch("severity")} onValueChange={(v) => form.setValue("severity", v as AlertSeverity)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SEVERITIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input {...form.register("title")} />
              {form.formState.errors.title && <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea rows={3} {...form.register("description")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>{t("common.cancel")}</Button>
              <Button type="submit">{t("common.create")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
