import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Inbox, Eye, Archive, Trash2, Mail } from "lucide-react";
import { listMessages, updateMessage, deleteMessage } from "@/lib/firebase/repositories/contact";
import { logAction } from "@/lib/firebase/repositories/settings";
import { useAuth } from "@/contexts/AuthProvider";
import { toast } from "@/components/ui/toast";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import { formatDateShort } from "@/lib/utils";
import type { ContactMessage, ContactMessageStatus } from "@/types";

export function AdminMessages() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ContactMessageStatus | "all">("all");
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [notes, setNotes] = useState("");

  const messagesQ = useQuery({
    queryKey: ["admin", "messages", { statusFilter }],
    queryFn: () => listMessages({ status: statusFilter === "all" ? undefined : statusFilter }),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return messagesQ.data ?? [];
    return (messagesQ.data ?? []).filter(
      (m) => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || m.subject.toLowerCase().includes(q),
    );
  }, [messagesQ.data, search]);

  const markAs = async (msg: ContactMessage, status: ContactMessageStatus) => {
    if (!profile) return;
    try {
      await updateMessage(msg.id, { status });
      await logAction({
        actorUid: profile.uid,
        actorEmail: profile.email,
        action: status === "ARCHIVED" ? "MESSAGE_ARCHIVED" : "MESSAGE_READ",
        target: msg.email,
        targetId: msg.id,
      });
      toast({ title: `Marked as ${status}`, variant: "success" });
      void queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      setSelected(null);
    } catch (err) {
      toast({ title: t("errors.generic"), variant: "error" });
    }
  };

  const saveNotes = async () => {
    if (!selected || !profile) return;
    try {
      await updateMessage(selected.id, { internalNotes: notes });
      toast({ title: "Notes saved", variant: "success" });
      void queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      setSelected(null);
    } catch (err) {
      toast({ title: t("errors.generic"), variant: "error" });
    }
  };

  const onDelete = async (msg: ContactMessage) => {
    if (!profile) return;
    if (!confirm("Delete this message?")) return;
    try {
      await deleteMessage(msg.id);
      await logAction({ actorUid: profile.uid, actorEmail: profile.email, action: "MESSAGE_DELETED", targetId: msg.id });
      toast({ title: "Message deleted", variant: "success" });
      void queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      setSelected(null);
    } catch (err) {
      toast({ title: t("errors.generic"), variant: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">{t("admin.messages")}</h1>
        <p className="text-sm text-muted-foreground">Read, archive, and respond to contact messages.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder={t("common.search")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as ContactMessageStatus | "all")}>
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("common.all")}</SelectItem>
            <SelectItem value="NEW">New</SelectItem>
            <SelectItem value="READ">Read</SelectItem>
            <SelectItem value="ARCHIVED">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {messagesQ.isLoading ? (
        <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No messages" icon={Inbox} />
      ) : (
        <div className="space-y-2">
          {filtered.map((msg) => (
            <Card key={msg.id} className="hover:border-honey-300 cursor-pointer" onClick={() => { setSelected(msg); setNotes(msg.internalNotes ?? ""); if (msg.status === "NEW") void markAs(msg, "READ"); }}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant={msg.status === "NEW" ? "warning" : msg.status === "ARCHIVED" ? "default" : "success"}>
                        {msg.status}
                      </Badge>
                      <p className="font-medium">{msg.subject}</p>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground truncate">{msg.message}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {msg.name} · {msg.email} · {formatDateShort(msg.createdAt)}
                    </p>
                  </div>
                  <Eye className="h-4 w-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.subject}</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-xs text-muted-foreground">From</p><p className="font-medium">{selected.name}</p></div>
                  <div><p className="text-xs text-muted-foreground">Email</p><p className="font-medium">{selected.email}</p></div>
                  {selected.organization && <div><p className="text-xs text-muted-foreground">Organization</p><p className="font-medium">{selected.organization}</p></div>}
                  <div><p className="text-xs text-muted-foreground">Date</p><p className="font-medium">{formatDateShort(selected.createdAt)}</p></div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Message</p>
                  <div className="rounded-md border border-border bg-muted/20 p-3 whitespace-pre-wrap">{selected.message}</div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Internal notes</p>
                  <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add internal notes..." />
                </div>
              </div>
              <DialogFooter className="flex flex-wrap gap-2">
                <Button variant="ghost" size="sm" onClick={() => selected && onDelete(selected)}>
                  <Trash2 className="h-4 w-4" /> {t("common.delete")}
                </Button>
                <Button variant="outline" size="sm" onClick={() => selected && markAs(selected, "ARCHIVED")}>
                  <Archive className="h-4 w-4" /> Archive
                </Button>
                <Button size="sm" onClick={saveNotes}>
                  <Mail className="h-4 w-4" /> Save notes
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
