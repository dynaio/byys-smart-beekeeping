import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Image as ImageIcon, ExternalLink } from "lucide-react";
import { listMedia, createMedia, updateMedia, deleteMedia } from "@/lib/firebase/repositories/settings";
import { logAction } from "@/lib/firebase/repositories/settings";
import { useAuth } from "@/contexts/AuthProvider";
import { toast } from "@/components/ui/toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import type { MediaAsset } from "@/types";

export function AdminMedia() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Partial<MediaAsset> | null>(null);

  const mediaQ = useQuery({ queryKey: ["admin", "media"], queryFn: listMedia });

  const save = async () => {
    if (!editing || !profile) return;
    try {
      if (editing.id) {
        await updateMedia(editing.id, editing);
        await logAction({ actorUid: profile.uid, actorEmail: profile.email, action: "MEDIA_UPDATED", targetId: editing.id });
        toast({ title: "Media updated", variant: "success" });
      } else {
        const id = await createMedia({
          url: editing.url ?? "",
          alt: editing.alt ?? "",
          filename: editing.filename ?? "",
          contentType: editing.contentType ?? "",
          category: editing.category ?? "",
        });
        await logAction({ actorUid: profile.uid, actorEmail: profile.email, action: "MEDIA_CREATED", targetId: id });
        toast({ title: "Media added", variant: "success" });
      }
      void queryClient.invalidateQueries({ queryKey: ["admin", "media"] });
      setEditing(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.generic");
      toast({ title: t("errors.generic"), description: msg, variant: "error" });
    }
  };

  const onDelete = async (m: MediaAsset) => {
    if (!profile) return;
    if (!confirm("Remove this media reference?")) return;
    try {
      await deleteMedia(m.id);
      await logAction({ actorUid: profile.uid, actorEmail: profile.email, action: "MEDIA_DELETED", targetId: m.id });
      toast({ title: "Media removed", variant: "success" });
      void queryClient.invalidateQueries({ queryKey: ["admin", "media"] });
    } catch (err) {
      toast({ title: t("errors.generic"), variant: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">{t("admin.media")}</h1>
          <p className="text-sm text-muted-foreground">
            Reference images by URL. BYYS does not assume Firebase Storage is on the Spark plan.
          </p>
        </div>
        <Button onClick={() => setEditing({})}>
          <Plus className="h-4 w-4" /> Add media
        </Button>
      </div>

      <div className="rounded-md border border-honey-200 bg-honey-50 p-3 text-xs text-honey-900 dark:bg-honey-900/20 dark:text-honey-200 dark:border-honey-800">
        {t("admin.mediaStorageNote")}
      </div>

      {mediaQ.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : (mediaQ.data ?? []).length === 0 ? (
        <EmptyState title="No media yet" icon={ImageIcon} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(mediaQ.data ?? []).map((m) => (
            <Card key={m.id}>
              <CardContent className="p-4">
                <div className="aspect-video bg-muted rounded-md overflow-hidden mb-3 flex items-center justify-center">
                  <img src={m.url} alt={m.alt} className="h-full w-full object-cover" />
                </div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{m.filename || m.alt}</p>
                    {m.category && <Badge variant="honey" className="mt-1">{m.category}</Badge>}
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => setEditing(m)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" asChild>
                      <a href={m.url} target="_blank" rel="noreferrer noopener">
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => onDelete(m)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="mt-2 text-xs text-muted-foreground truncate">{m.url}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit media" : "Add media"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>URL</Label>
              <Input value={editing?.url ?? ""} onChange={(e) => setEditing({ ...editing, url: e.target.value })} placeholder="https://... or /icons/..." />
            </div>
            <div className="space-y-1.5">
              <Label>Alt text</Label>
              <Input value={editing?.alt ?? ""} onChange={(e) => setEditing({ ...editing, alt: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Filename</Label>
                <Input value={editing?.filename ?? ""} onChange={(e) => setEditing({ ...editing, filename: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Input value={editing?.category ?? ""} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditing(null)}>{t("common.cancel")}</Button>
            <Button onClick={save}>{t("common.save")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
