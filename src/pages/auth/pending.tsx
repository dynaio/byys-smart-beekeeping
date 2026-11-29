import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Clock, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthProvider";
import { resendVerificationEmail } from "@/lib/firebase/auth";
import { toast } from "@/components/ui/toast";
import { useState } from "react";

export function PendingPage() {
  const { t } = useTranslation();
  const { user, profile, isEmailVerified, signOut } = useAuth();
  const [sending, setSending] = useState(false);

  const onResend = async () => {
    setSending(true);
    try {
      await resendVerificationEmail();
      toast({ title: t("auth.resendVerification"), description: t("auth.checkInbox"), variant: "success" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.generic");
      toast({ title: t("errors.generic"), description: msg, variant: "error" });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="flex-1 flex items-center justify-center p-6">
        <Card className="max-w-md w-full text-center shadow-xl">
          <CardContent className="p-8">
            <div className="mx-auto w-fit rounded-full bg-honey-500/10 p-4">
              <Clock className="h-10 w-10 text-honey-600" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold">{t("auth.pendingTitle")}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{t("auth.pendingSubtitle")}</p>

            {profile && (
              <div className="mt-4 rounded-md border border-border bg-muted/30 p-4 text-left text-sm">
                <p><span className="text-muted-foreground">Name:</span> {profile.displayName}</p>
                <p><span className="text-muted-foreground">Email:</span> {profile.email}</p>
                <p><span className="text-muted-foreground">Status:</span> {profile.status}</p>
                <p><span className="text-muted-foreground">Email verified:</span> {profile.emailVerified ? "Yes" : "No"}</p>
              </div>
            )}

            {!isEmailVerified && (
              <div className="mt-4 rounded-md border border-honey-200 bg-honey-50 p-3 text-sm text-honey-900">
                <MailCheck className="h-4 w-4 inline mr-1" />
                {t("auth.emailVerifiedNotice")}
                <button
                  onClick={onResend}
                  disabled={sending}
                  className="block mt-2 text-xs font-semibold underline disabled:opacity-50"
                >
                  {sending ? t("common.sending") : t("auth.resendVerification")}
                </button>
              </div>
            )}

            <Button asChild variant="outline" className="mt-6" onClick={() => void signOut()}>
              <Link to="/">{t("auth.logout")}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
