import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import {
  getPages,
  getSections,
  createPage,
  updatePage,
  deletePage,
  createSection,
  updateSection,
  deleteSection,
} from "@/lib/firebase/repositories/cms";
import { logAction } from "@/lib/firebase/repositories/settings";
import { useAuth } from "@/contexts/AuthProvider";
import { toast } from "@/components/ui/toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import type { Page, ContentSection } from "@/types";

export function AdminCms() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [selectedPage, setSelectedPage] = useState<Page | null>(null);
  const [editingPage, setEditingPage] = useState<Partial<Page> | null>(null);
  const [editingSection, setEditingSection] = useState<Partial<ContentSection> | null>(null);

  const pagesQ = useQuery({ queryKey: ["admin", "pages"], queryFn: getPages });
  const sectionsQ = useQuery({
    queryKey: ["admin", "sections", selectedPage?.slug],
    queryFn: () => (selectedPage ? getSections(selectedPage.slug) : Promise.resolve([])),
    enabled: !!selectedPage,
  });

  const savePage = async () => {
    if (!editingPage || !profile) return;
    try {
      if (editingPage.id) {
        await updatePage(editingPage.id, editingPage);
        await logAction({ actorUid: profile.uid, actorEmail: profile.email, action: "PAGE_UPDATED", target: editingPage.slug, targetId: editingPage.id });
        toast({ title: "Page updated", variant: "success" });
      } else {
        const id = await createPage({
          slug: editingPage.slug ?? "",
          title: editingPage.title ?? "",
          description: editingPage.description ?? "",
          published: editingPage.published ?? false,
          order: editingPage.order ?? 0,
        });
        await logAction({ actorUid: profile.uid, actorEmail: profile.email, action: "PAGE_CREATED", target: editingPage.slug, targetId: id });
        toast({ title: "Page created", variant: "success" });
      }
      void queryClient.invalidateQueries({ queryKey: ["admin", "pages"] });
      setEditingPage(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.generic");
      toast({ title: t("errors.generic"), description: msg, variant: "error" });
    }
  };

  const saveSection = async () => {
    if (!editingSection || !profile || !selectedPage) return;
    try {
      if (editingSection.id) {
        await updateSection(editingSection.id, editingSection);
        toast({ title: "Section updated", variant: "success" });
      } else {
        const id = await createSection({
          pageSlug: selectedPage.slug,
          heading: editingSection.heading ?? "",
          body: editingSection.body ?? "",
          imageUrl: editingSection.imageUrl ?? "",
          imageAlt: editingSection.imageAlt ?? "",
          order: editingSection.order ?? 0,
          published: editingSection.published ?? false,
        });
        await logAction({ actorUid: profile.uid, actorEmail: profile.email, action: "PAGE_UPDATED", target: selectedPage.slug, targetId: id });
        toast({ title: "Section created", variant: "success" });
      }
      void queryClient.invalidateQueries({ queryKey: ["admin", "sections", selectedPage.slug] });
      setEditingSection(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.generic");
      toast({ title: t("errors.generic"), description: msg, variant: "error" });
    }
  };

  const togglePublish = async (page: Page) => {
    if (!profile) return;
    try {
      await updatePage(page.id, { published: !page.published });
      await logAction({ actorUid: profile.uid, actorEmail: profile.email, action: "PAGE_PUBLISHED", target: page.slug, targetId: page.id, metadata: { published: !page.published } });
      toast({ title: page.published ? "Page unpublished" : "Page published", variant: "success" });
      void queryClient.invalidateQueries({ queryKey: ["admin", "pages"] });
    } catch (err) {
      toast({ title: t("errors.generic"), variant: "error" });
    }
  };

  const onDeletePage = async (page: Page) => {
    if (!profile) return;
    if (!confirm(`Delete page "${page.title}"? This cannot be undone.`)) return;
    try {
      await deletePage(page.id);
      await logAction({ actorUid: profile.uid, actorEmail: profile.email, action: "PAGE_DELETED", target: page.slug, targetId: page.id });
      toast({ title: "Page deleted", variant: "success" });
      void queryClient.invalidateQueries({ queryKey: ["admin", "pages"] });
      if (selectedPage?.id === page.id) setSelectedPage(null);
    } catch (err) {
      toast({ title: t("errors.generic"), variant: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">{t("admin.cms")}</h1>
          <p className="text-sm text-muted-foreground">Edit public pages without touching source code.</p>
        </div>
        <Button onClick={() => setEditingPage({ published: false, order: (pagesQ.data?.length ?? 0) })}>
          <Plus className="h-4 w-4" /> New page
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-3">
          <h2 className="font-display text-sm font-semibold uppercase text-muted-foreground">Pages</h2>
          {pagesQ.isLoading ? (
            <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}</div>
          ) : (pagesQ.data ?? []).length === 0 ? (
            <EmptyState title="No pages yet" icon={FileText} />
          ) : (
            <div className="space-y-2">
              {(pagesQ.data ?? []).map((p) => (
                <Card
                  key={p.id}
                  className={`cursor-pointer transition-colors ${selectedPage?.id === p.id ? "border-honey-500" : "hover:border-honey-300"}`}
                  onClick={() => setSelectedPage(p)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-medium truncate">{p.title}</p>
                        <p className="text-xs text-muted-foreground truncate">/{p.slug}</p>
                      </div>
                      <Badge variant={p.published ? "success" : "default"}>
                        {p.published ? "Published" : "Draft"}
                      </Badge>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setEditingPage(p); }}>
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); togglePublish(p); }}>
                        {p.published ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); onDeletePage(p); }}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          {selectedPage ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">Sections — {selectedPage.title}</h2>
                <Button size="sm" onClick={() => setEditingSection({ published: false, order: (sectionsQ.data?.length ?? 0) })}>
                  <Plus className="h-4 w-4" /> New section
                </Button>
              </div>
              {sectionsQ.isLoading ? (
                <CardSkeleton />
              ) : (sectionsQ.data ?? []).length === 0 ? (
                <EmptyState title="No sections yet" icon={FileText} />
              ) : (
                <div className="space-y-3">
                  {(sectionsQ.data ?? []).map((s) => (
                    <Card key={s.id}>
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{s.heading}</p>
                              <Badge variant={s.published ? "success" : "default"}>
                                {s.published ? "Published" : "Draft"}
                              </Badge>
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground line-clamp-3">{s.body}</p>
                            {s.imageUrl && (
                              <img src={s.imageUrl} alt={s.imageAlt ?? ""} className="mt-3 rounded-md max-h-32 object-cover" />
                            )}
                          </div>
                          <div className="flex flex-col gap-1">
                            <Button size="icon" variant="ghost" onClick={() => setEditingSection(s)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={async () => {
                              if (!confirm("Delete this section?")) return;
                              await deleteSection(s.id);
                              void queryClient.invalidateQueries({ queryKey: ["admin", "sections", selectedPage.slug] });
                              toast({ title: "Section deleted", variant: "success" });
                            }}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <EmptyState title="Select a page" description="Choose a page from the left to manage its sections." />
          )}
        </div>
      </div>

      {/* Page editor dialog */}
      <Dialog open={!!editingPage} onOpenChange={(o) => !o && setEditingPage(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingPage?.id ? "Edit page" : "New page"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Slug</Label>
              <Input value={editingPage?.slug ?? ""} onChange={(e) => setEditingPage({ ...editingPage, slug: e.target.value })} placeholder="about" />
            </div>
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input value={editingPage?.title ?? ""} onChange={(e) => setEditingPage({ ...editingPage, title: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea value={editingPage?.description ?? ""} onChange={(e) => setEditingPage({ ...editingPage, description: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Order</Label>
              <Input type="number" value={editingPage?.order ?? 0} onChange={(e) => setEditingPage({ ...editingPage, order: Number(e.target.value) })} />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={editingPage?.published ?? false} onCheckedChange={(v) => setEditingPage({ ...editingPage, published: v })} />
              <Label>Published</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditingPage(null)}>{t("common.cancel")}</Button>
            <Button onClick={savePage}>{t("common.save")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Section editor dialog */}
      <Dialog open={!!editingSection} onOpenChange={(o) => !o && setEditingSection(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingSection?.id ? "Edit section" : "New section"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Heading</Label>
              <Input value={editingSection?.heading ?? ""} onChange={(e) => setEditingSection({ ...editingSection, heading: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Body</Label>
              <Textarea rows={6} value={editingSection?.body ?? ""} onChange={(e) => setEditingSection({ ...editingSection, body: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Image URL</Label>
                <Input value={editingSection?.imageUrl ?? ""} onChange={(e) => setEditingSection({ ...editingSection, imageUrl: e.target.value })} placeholder="https://..." />
              </div>
              <div className="space-y-1.5">
                <Label>Image alt</Label>
                <Input value={editingSection?.imageAlt ?? ""} onChange={(e) => setEditingSection({ ...editingSection, imageAlt: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Order</Label>
              <Input type="number" value={editingSection?.order ?? 0} onChange={(e) => setEditingSection({ ...editingSection, order: Number(e.target.value) })} />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={editingSection?.published ?? false} onCheckedChange={(v) => setEditingSection({ ...editingSection, published: v })} />
              <Label>Published</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditingSection(null)}>{t("common.cancel")}</Button>
            <Button onClick={saveSection}>{t("common.save")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
