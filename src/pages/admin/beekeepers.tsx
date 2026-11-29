import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  CheckCircle2,
  XCircle,
  Ban,
  RotateCcw,
  ShieldCheck,
  User as UserIcon,
  Eye,
} from "lucide-react";
import { listUsers, adminUpdateUser } from "@/lib/firebase/repositories/users";
import { logAction } from "@/lib/firebase/repositories/settings";
import { useAuth } from "@/contexts/AuthProvider";
import { toast } from "@/components/ui/toast";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import { formatDateShort, initials } from "@/lib/utils";
import { COUNTRIES, countryLabel } from "@/lib/utils/countries";
import { useLocale } from "@/contexts/LocaleProvider";
import type { UserProfile, UserStatus, UserRole } from "@/types";

export function AdminBeekeepers() {
  const { t } = useTranslation();
  const { language } = useLocale();
  const { profile: me } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<UserStatus | "all">("all");
  const [countryFilter, setCountryFilter] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ user: UserProfile; action: string } | null>(null);

  const usersQ = useQuery({
    queryKey: ["admin", "users", { statusFilter, countryFilter }],
    queryFn: () =>
      listUsers({
        status: statusFilter === "all" ? undefined : statusFilter,
        country: countryFilter === "all" ? undefined : countryFilter,
      }),
  });

  // Debounced search client-side (the list is already scoped; we filter locally to keep read cost low).
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return usersQ.data ?? [];
    return (usersQ.data ?? []).filter(
      (u) =>
        u.displayName?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q),
    );
  }, [usersQ.data, search]);

  const performAction = async (user: UserProfile, action: string) => {
    if (!me) return;
    if (user.uid === me.uid && (action === "suspend" || action === "reject")) {
      toast({ title: t("errors.generic"), description: "You cannot suspend your own account.", variant: "warning" });
      return;
    }
    try {
      const patch: Partial<UserProfile> = {};
      let auditAction: Parameters<typeof logAction>[0]["action"] = "USER_UPDATED";
      let toastMsg = "";

      switch (action) {
        case "approve":
          patch.status = "active";
          auditAction = "USER_APPROVED";
          toastMsg = `${user.displayName} approved.`;
          break;
        case "reject":
          patch.status = "rejected";
          auditAction = "USER_REJECTED";
          toastMsg = `${user.displayName} rejected.`;
          break;
        case "suspend":
          patch.status = "suspended";
          auditAction = "USER_SUSPENDED";
          toastMsg = `${user.displayName} suspended.`;
          break;
        case "reactivate":
          patch.status = "active";
          auditAction = "USER_REACTIVATED";
          toastMsg = `${user.displayName} reactivated.`;
          break;
        case "makeAdmin":
          patch.role = "admin";
          auditAction = "USER_ROLE_CHANGED";
          toastMsg = `${user.displayName} is now an admin.`;
          break;
        case "makeBeekeeper":
          patch.role = "beekeeper";
          auditAction = "USER_ROLE_CHANGED";
          toastMsg = `${user.displayName} is now a beekeeper.`;
          break;
        default:
          return;
      }

      await adminUpdateUser(user.uid, patch);
      await logAction({
        actorUid: me.uid,
        actorEmail: me.email,
        action: auditAction,
        target: user.email,
        targetId: user.uid,
        metadata: { before: { role: user.role, status: user.status }, after: patch },
      });
      toast({ title: "Action completed", description: toastMsg, variant: "success" });
      void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
      setConfirmAction(null);
      setSelectedUser(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.generic");
      toast({ title: t("errors.generic"), description: msg, variant: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl font-bold">{t("admin.beekeepers")}</h1>
          <p className="text-sm text-muted-foreground">
            Approve, suspend, and manage beekeeper accounts.
          </p>
        </div>
      </div>

      {/* Note about Firebase Auth suspension limitation */}
      {/* Note about suspension semantics */}
      <div className="rounded-md border border-honey-200 bg-honey-50 p-3 text-xs text-honey-900 dark:bg-honey-900/20 dark:text-honey-200 dark:border-honey-800">
        {t("admin.suspensionNote")}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("common.search")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ps-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as UserStatus | "all")}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder={t("common.status")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("common.all")}</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <Select value={countryFilter} onValueChange={setCountryFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t("auth.country")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("common.all")}</SelectItem>
            {COUNTRIES.map((c) => (
              <SelectItem key={c.code} value={c.code}>{c[language] ?? c.en}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {usersQ.isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState title={t("common.noResults")} icon={UserIcon} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/30 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">User</th>
                    <th className="px-4 py-3 text-left font-medium">Role</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                    <th className="px-4 py-3 text-left font-medium">Country</th>
                    <th className="px-4 py-3 text-left font-medium">Email verified</th>
                    <th className="px-4 py-3 text-left font-medium">Created</th>
                    <th className="px-4 py-3 text-right font-medium">{t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((u) => (
                    <tr key={u.uid} className="hover:bg-muted/20">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-[10px]">{initials(u.displayName)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{u.displayName}</p>
                            <p className="text-xs text-muted-foreground">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={u.role === "admin" ? "honey" : "default"}>{u.role}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={statusVariant(u.status)}>{u.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {u.country ? countryLabel(u.country, language) : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {u.emailVerified ? (
                          <span className="text-emerald-600 text-xs">Verified</span>
                        ) : (
                          <span className="text-muted-foreground text-xs">Pending</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{formatDateShort(u.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="ghost" onClick={() => setSelectedUser(u)}>
                          <Eye className="h-4 w-4" /> View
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

      {/* User detail dialog */}
      <Dialog open={!!selectedUser} onOpenChange={(o) => !o && setSelectedUser(null)}>
        <DialogContent className="max-w-lg">
          {selectedUser && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>{initials(selectedUser.displayName)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p>{selectedUser.displayName}</p>
                    <p className="text-xs text-muted-foreground font-normal">{selectedUser.email}</p>
                  </div>
                </DialogTitle>
                <DialogDescription>
                  Joined {formatDateShort(selectedUser.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <Detail label="Role" value={selectedUser.role} />
                <Detail label="Status" value={selectedUser.status} />
                <Detail label="Phone" value={selectedUser.phone || "—"} />
                <Detail label="Organization" value={selectedUser.organization || "—"} />
                <Detail label="Country" value={selectedUser.country ? countryLabel(selectedUser.country, language) : "—"} />
                <Detail label="Preferred language" value={selectedUser.preferredLanguage ?? "en"} />
                <Detail label="Email verified" value={selectedUser.emailVerified ? "Yes" : "No"} />
              </div>

              <div className="grid grid-cols-2 gap-2 mt-4">
                {selectedUser.status === "pending" && (
                  <Button size="sm" variant="primary" onClick={() => setConfirmAction({ user: selectedUser, action: "approve" })}>
                    <CheckCircle2 className="h-4 w-4" /> {t("admin.actions.approve")}
                  </Button>
                )}
                {selectedUser.status === "pending" && (
                  <Button size="sm" variant="outline" onClick={() => setConfirmAction({ user: selectedUser, action: "reject" })}>
                    <XCircle className="h-4 w-4" /> {t("admin.actions.reject")}
                  </Button>
                )}
                {selectedUser.status === "active" && (
                  <Button size="sm" variant="destructive" onClick={() => setConfirmAction({ user: selectedUser, action: "suspend" })}>
                    <Ban className="h-4 w-4" /> {t("admin.actions.suspend")}
                  </Button>
                )}
                {(selectedUser.status === "suspended" || selectedUser.status === "rejected") && (
                  <Button size="sm" variant="primary" onClick={() => setConfirmAction({ user: selectedUser, action: "reactivate" })}>
                    <RotateCcw className="h-4 w-4" /> {t("admin.actions.reactivate")}
                  </Button>
                )}
                {selectedUser.role !== "admin" && (
                  <Button size="sm" variant="outline" onClick={() => setConfirmAction({ user: selectedUser, action: "makeAdmin" })}>
                    <ShieldCheck className="h-4 w-4" /> {t("admin.actions.makeAdmin")}
                  </Button>
                )}
                {selectedUser.role === "admin" && selectedUser.uid !== me?.uid && (
                  <Button size="sm" variant="outline" onClick={() => setConfirmAction({ user: selectedUser, action: "makeBeekeeper" })}>
                    <UserIcon className="h-4 w-4" /> {t("admin.actions.makeBeekeeper")}
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm dialog */}
      <Dialog open={!!confirmAction} onOpenChange={(o) => !o && setConfirmAction(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Confirm action</DialogTitle>
            <DialogDescription>
              You are about to {confirmAction?.action} {confirmAction?.user.displayName}'s account.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirmAction(null)}>{t("common.cancel")}</Button>
            <Button
              variant={confirmAction?.action === "suspend" || confirmAction?.action === "reject" ? "destructive" : "primary"}
              onClick={() => confirmAction && performAction(confirmAction.user, confirmAction.action)}
            >
              {t("common.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}

function statusVariant(status: UserStatus): "success" | "warning" | "destructive" | "default" {
  if (status === "active") return "success";
  if (status === "pending") return "warning";
  if (status === "suspended") return "destructive";
  return "default";
}

export type { UserRole };
