import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Boxes, Plus, Pencil, Trash2 } from "lucide-react";
import { createHive, updateHive, deleteHive } from "@/lib/firebase/repositories/hives";
import { useMyApiaries, useMyHives } from "@/hooks/use-beekeeper-data";
import { useAuth } from "@/contexts/AuthProvider";
import { toast } from "@/components/ui/toast";
import { hiveSchema, type HiveInput } from "@/lib/validation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/empty-state";
import { formatDateShort } from "@/lib/utils";
import { Reveal } from "@/components/common/reveal";
import type { Hive, HiveType, HiveStatus } from "@/types";

const HIVE_TYPES: HiveType[] = ["LANGSTROTH", "TOP_BAR", "WARRE", "DADANT", "FLOW_HIVE", "OTHER"];
const HIVE_STATUSES: HiveStatus[] = ["ACTIVE", "INACTIVE", "MAINTENANCE", "LOST"];

export function BeekeeperHives() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const [editing, setEditing] = useState<Partial<Hive> | null>(null);

  // Real-time listeners — new/updated/deleted hives appear without refresh.
  const apiaries = useMyApiaries(profile?.uid);
  const hives = useMyHives(profile?.uid);

  const form = useForm<HiveInput>({
    resolver: zodResolver(hiveSchema),
    defaultValues: {
      name: "",
      apiaryId: "",
      description: "",
      type: "LANGSTROTH",
      status: "ACTIVE",
      installationDate: "",
    },
  });

  const openCreate = () => {
    form.reset({
      name: "",
      apiaryId: apiaries.data?.[0]?.id ?? "",
      description: "",
      type: "LANGSTROTH",
      status: "ACTIVE",
      installationDate: "",
    });
    setEditing({});
  };
  const openEdit = (h: Hive) => {
    form.reset({
      name: h.name,
      apiaryId: h.apiaryId,
      description: h.description ?? "",
      type: h.type,
      status: h.status,
      installationDate: h.installationDate?.toDate
        ? new Date(h.installationDate.toDate()).toISOString().split("T")[0]
        : "",
    });
    setEditing(h);
  };

  const onSubmit = async (values: HiveInput) => {
    if (!profile) return;
    try {
      const { Timestamp } = await import("firebase/firestore");
      const payload = {
        ...values,
        installationDate: values.installationDate
          ? Timestamp.fromDate(new Date(values.installationDate))
          : null,
      };
      if (editing?.id) {
        await updateHive(editing.id, payload);
        toast({ title: t("beekeeper.hives"), description: t("common.update"), variant: "success" });
      } else {
        await createHive(profile.uid, payload);
        toast({ title: t("beekeeper.hives"), description: t("common.create"), variant: "success" });
      }
      setEditing(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.generic");
      toast({ title: t("errors.generic"), description: msg, variant: "error" });
    }
  };

  const onDelete = async (h: Hive) => {
    if (!profile) return;
    if (!confirm(`${t("common.delete")} "${h.name}"?`)) return;
    try {
      await deleteHive(h.id);
      toast({ title: t("common.delete"), variant: "success" });
    } catch (err) {
      toast({ title: t("errors.generic"), variant: "error" });
    }
  };

  const apiaryName = (id: string) => apiaries.data?.find((a) => a.id === id)?.name ?? t("beekeeper.unknownApiary");

  const isLoading = hives.isLoading || apiaries.isLoading;
  const hasNoApiaries = !apiaries.isLoading && apiaries.data.length === 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <Reveal>
        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">{t("beekeeper.hives")}</h1>
            <p className="text-sm text-muted-foreground">{t("beekeeper.hivesSubtitle")}</p>
          </div>
          <Button onClick={openCreate} disabled={hasNoApiaries}>
            <Plus className="h-4 w-4" /> {t("beekeeper.newHive")}
          </Button>
        </div>
      </Reveal>

      {hasNoApiaries && (
        <div className="rounded-md border border-honey-200 bg-honey-50 p-3 text-sm text-honey-900 dark:bg-honey-900/20 dark:text-honey-200 dark:border-honey-800">
          {t("beekeeper.needApiaryFirst")}
        </div>
      )}

      {hives.error ? (
        <ErrorState title={t("errors.generic")} description={hives.error.message} onRetry={hives.refetch} />
      ) : isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : hives.data.length === 0 ? (
        <EmptyState
          title={t("beekeeper.noHives")}
          icon={Boxes}
          action={
            <Button onClick={openCreate} disabled={hasNoApiaries}>
              <Plus className="h-4 w-4" /> {t("beekeeper.newHive")}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hives.data.map((h, idx) => (
            <Reveal key={h.id} delay={idx * 50}>
              <Card className="group h-full transition-all hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display font-semibold truncate">{h.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{apiaryName(h.apiaryId)}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openEdit(h)}
                        aria-label={t("common.edit")}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onDelete(h)}
                        aria-label={t("common.delete")}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge variant="default">{h.type.replace(/_/g, " ")}</Badge>
                    <Badge
                      variant={
                        h.status === "ACTIVE"
                          ? "success"
                          : h.status === "LOST"
                            ? "destructive"
                            : "warning"
                      }
                    >
                      {h.status}
                    </Badge>
                  </div>
                  {h.description && (
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{h.description}</p>
                  )}
                  <p className="mt-3 text-xs text-muted-foreground">
                    {t("common.createdAt")} {formatDateShort(h.createdAt)}
                  </p>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing?.id ? t("common.edit") : t("beekeeper.newHive")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="hive-name">{t("beekeeper.hiveName")}</Label>
              <Input
                id="hive-name"
                autoComplete="off"
                maxLength={100}
                {...form.register("name")}
              />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>{t("beekeeper.apiary")}</Label>
              <Select
                value={form.watch("apiaryId")}
                onValueChange={(v) => form.setValue("apiaryId", v, { shouldValidate: true })}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("beekeeper.selectApiary")} />
                </SelectTrigger>
                <SelectContent>
                  {apiaries.data.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.apiaryId && (
                <p className="text-xs text-destructive">{form.formState.errors.apiaryId.message}</p>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t("beekeeper.hiveType")}</Label>
                <Select
                  value={form.watch("type")}
                  onValueChange={(v) => form.setValue("type", v as HiveType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {HIVE_TYPES.map((tp) => (
                      <SelectItem key={tp} value={tp}>
                        {t(`beekeeper.hiveTypes.${tp}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>{t("common.status")}</Label>
                <Select
                  value={form.watch("status")}
                  onValueChange={(v) => form.setValue("status", v as HiveStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {HIVE_STATUSES.map((st) => (
                      <SelectItem key={st} value={st}>
                        {t(`beekeeper.hiveStatuses.${st}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="hive-installation">{t("beekeeper.installationDate")}</Label>
              <Input
                id="hive-installation"
                type="date"
                autoComplete="off"
                {...form.register("installationDate")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="hive-description">{t("beekeeper.description")}</Label>
              <Textarea
                id="hive-description"
                rows={3}
                maxLength={2000}
                {...form.register("description")}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                {t("common.cancel")}
              </Button>
              <Button type="submit">{t("common.save")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
