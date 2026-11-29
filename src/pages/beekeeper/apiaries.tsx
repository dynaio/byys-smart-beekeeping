import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Map, Plus, Pencil, Trash2 } from "lucide-react";
import { createApiary, updateApiary, deleteApiary } from "@/lib/firebase/repositories/apiaries";
import { useMyApiaries } from "@/hooks/use-beekeeper-data";
import { useAuth } from "@/contexts/AuthProvider";
import { toast } from "@/components/ui/toast";
import { apiarySchema, type ApiaryInput } from "@/lib/validation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import { COUNTRIES } from "@/lib/utils/countries";
import { useLocale } from "@/contexts/LocaleProvider";
import { formatDateShort, countryLabel } from "@/lib/utils";
import { Reveal } from "@/components/common/reveal";
import type { Apiary } from "@/types";

export function BeekeeperApiaries() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const { language } = useLocale();
  const [editing, setEditing] = useState<Partial<Apiary> | null>(null);

  const apiaries = useMyApiaries(profile?.uid);

  const form = useForm<ApiaryInput>({
    resolver: zodResolver(apiarySchema),
    defaultValues: { name: "", description: "", location: "", country: "", latitude: null, longitude: null, notes: "" },
  });

  const openCreate = () => {
    form.reset({ name: "", description: "", location: "", country: "", latitude: null, longitude: null, notes: "" });
    setEditing({});
  };
  const openEdit = (a: Apiary) => {
    form.reset({
      name: a.name,
      description: a.description ?? "",
      location: a.location ?? "",
      country: a.country ?? "",
      latitude: a.latitude ?? null,
      longitude: a.longitude ?? null,
      notes: a.notes ?? "",
    });
    setEditing(a);
  };

  const onSubmit = async (values: ApiaryInput) => {
    if (!profile) return;
    try {
      if (editing?.id) {
        await updateApiary(editing.id, values);
        toast({ title: t("beekeeper.apiaries"), description: t("common.update"), variant: "success" });
      } else {
        await createApiary(profile.uid, values);
        toast({ title: t("beekeeper.apiaries"), description: t("common.create"), variant: "success" });
      }
      setEditing(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.generic");
      toast({ title: t("errors.generic"), description: msg, variant: "error" });
    }
  };

  const onDelete = async (a: Apiary) => {
    if (!profile) return;
    if (!confirm(`${t("common.delete")} "${a.name}"?`)) return;
    try {
      await deleteApiary(a.id);
      toast({ title: t("common.delete"), variant: "success" });
    } catch (err) {
      toast({ title: t("errors.generic"), variant: "error" });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Reveal>
        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">{t("beekeeper.apiaries")}</h1>
            <p className="text-sm text-muted-foreground">{t("beekeeper.apiariesSubtitle")}</p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> {t("beekeeper.newApiary")}
          </Button>
        </div>
      </Reveal>

      {apiaries.error ? (
        <ErrorState title={t("errors.generic")} description={apiaries.error.message} onRetry={apiaries.refetch} />
      ) : apiaries.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : apiaries.data.length === 0 ? (
        <EmptyState
          title={t("beekeeper.noApiaries")}
          icon={Map}
          action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> {t("beekeeper.newApiary")}</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {apiaries.data.map((a, idx) => (
            <Reveal key={a.id} delay={idx * 50}>
              <Card className="group h-full transition-all hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display font-semibold truncate">{a.name}</p>
                      {a.country && (
                        <Badge variant="honey" className="mt-1">
                          {countryLabel(a.country, language)}
                        </Badge>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" onClick={() => openEdit(a)} aria-label={t("common.edit")}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => onDelete(a)} aria-label={t("common.delete")}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {a.description && (
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{a.description}</p>
                  )}
                  {a.location && (
                    <p className="mt-1 text-xs text-muted-foreground">{a.location}</p>
                  )}
                  {a.latitude != null && a.longitude != null && (
                    <p className="mt-1 text-xs text-muted-foreground font-mono">
                      {a.latitude.toFixed(4)}, {a.longitude.toFixed(4)}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-muted-foreground">
                    {t("common.createdAt")} {formatDateShort(a.createdAt)}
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
            <DialogTitle>{editing?.id ? t("common.edit") : t("beekeeper.newApiary")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="apiary-name">{t("beekeeper.apiaryName")}</Label>
              <Input id="apiary-name" autoComplete="off" maxLength={100} {...form.register("name")} />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="apiary-description">{t("beekeeper.description")}</Label>
              <Textarea id="apiary-description" rows={3} maxLength={2000} {...form.register("description")} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="apiary-location">{t("beekeeper.location")}</Label>
                <Input id="apiary-location" autoComplete="off" maxLength={200} {...form.register("location")} />
              </div>
              <div className="space-y-1.5">
                <Label>{t("auth.country")}</Label>
                <Select value={form.watch("country")} onValueChange={(v) => form.setValue("country", v)}>
                  <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map((c) => (
                      <SelectItem key={c.code} value={c.code}>{c[language] ?? c.en}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="apiary-lat">{t("beekeeper.latitude")}</Label>
                <Input
                  id="apiary-lat"
                  type="number"
                  step="any"
                  autoComplete="off"
                  {...form.register("latitude", { setValueAs: (v) => v === "" ? null : Number(v) })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="apiary-lng">{t("beekeeper.longitude")}</Label>
                <Input
                  id="apiary-lng"
                  type="number"
                  step="any"
                  autoComplete="off"
                  {...form.register("longitude", { setValueAs: (v) => v === "" ? null : Number(v) })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="apiary-notes">{t("beekeeper.notes")}</Label>
              <Textarea id="apiary-notes" rows={3} maxLength={2000} {...form.register("notes")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>{t("common.cancel")}</Button>
              <Button type="submit">{t("common.save")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
