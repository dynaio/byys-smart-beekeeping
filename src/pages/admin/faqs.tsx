import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, HelpCircle } from "lucide-react";
import { getAllFaqs, createFaq, updateFaq, deleteFaq } from "@/lib/firebase/repositories/faqs";
import { logAction } from "@/lib/firebase/repositories/settings";
import { useAuth } from "@/contexts/AuthProvider";
import { toast } from "@/components/ui/toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import type { FAQ } from "@/types";

export function AdminFaqs() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Partial<FAQ> | null>(null);

  const faqsQ = useQuery({ queryKey: ["admin", "faqs"], queryFn: getAllFaqs });

  const save = async () => {
    if (!editing || !profile) return;
    try {
      if (editing.id) {
        await updateFaq(editing.id, editing);
        await logAction({ actorUid: profile.uid, actorEmail: profile.email, action: "FAQ_UPDATED", targetId: editing.id });
        toast({ title: "FAQ updated", variant: "success" });
      } else {
        const id = await createFaq({
          question: editing.question ?? "",
          answer: editing.answer ?? "",
          category: editing.category ?? "General",
          order: editing.order ?? 0,
          published: editing.published ?? false,
        });
        await logAction({ actorUid: profile.uid, actorEmail: profile.email, action: "FAQ_CREATED", targetId: id });
        toast({ title: "FAQ created", variant: "success" });
      }
      void queryClient.invalidateQueries({ queryKey: ["admin", "faqs"] });
      void queryClient.invalidateQueries({ queryKey: ["faqs", "published"] });
      setEditing(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.generic");
      toast({ title: t("errors.generic"), description: msg, variant: "error" });
    }
  };

  const onDelete = async (faq: FAQ) => {
    if (!profile) return;
    if (!confirm("Delete this FAQ?")) return;
    try {
      await deleteFaq(faq.id);
      await logAction({ actorUid: profile.uid, actorEmail: profile.email, action: "FAQ_DELETED", targetId: faq.id });
      toast({ title: "FAQ deleted", variant: "success" });
      void queryClient.invalidateQueries({ queryKey: ["admin", "faqs"] });
      void queryClient.invalidateQueries({ queryKey: ["faqs", "published"] });
    } catch (err) {
      toast({ title: t("errors.generic"), variant: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">{t("admin.faq")}</h1>
          <p className="text-sm text-muted-foreground">Create, edit, reorder, and publish FAQs.</p>
        </div>
        <Button onClick={() => setEditing({ published: false, order: faqsQ.data?.length ?? 0, category: "General" })}>
          <Plus className="h-4 w-4" /> New FAQ
        </Button>
      </div>

      {faqsQ.isLoading ? (
        <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : (faqsQ.data ?? []).length === 0 ? (
        <EmptyState title="No FAQs yet" icon={HelpCircle} action={<Button onClick={() => setEditing({ published: false, order: 0, category: "General" })}><Plus className="h-4 w-4" /> New FAQ</Button>} />
      ) : (
        <div className="space-y-3">
          {[...(faqsQ.data ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((faq) => (
            <Card key={faq.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="honey">{faq.category}</Badge>
                      <Badge variant={faq.published ? "success" : "default"}>
                        {faq.published ? "Published" : "Draft"}
                      </Badge>
                      <span className="text-xs text-muted-foreground">order: {faq.order}</span>
                    </div>
                    <p className="mt-2 font-medium">{faq.question}</p>
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-3">{faq.answer}</p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Button size="icon" variant="ghost" onClick={() => setEditing(faq)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => onDelete(faq)}>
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
            <DialogTitle>{editing?.id ? "Edit FAQ" : "New FAQ"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Question</Label>
              <Input value={editing?.question ?? ""} onChange={(e) => setEditing({ ...editing, question: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Answer</Label>
              <Textarea rows={5} value={editing?.answer ?? ""} onChange={(e) => setEditing({ ...editing, answer: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Input value={editing?.category ?? ""} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Order</Label>
                <Input type="number" value={editing?.order ?? 0} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={editing?.published ?? false} onCheckedChange={(v) => setEditing({ ...editing, published: v })} />
              <Label>Published</Label>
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
