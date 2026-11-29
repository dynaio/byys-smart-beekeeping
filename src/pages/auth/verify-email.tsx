import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MailCheck, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthProvider";
import { resendVerificationEmail, reloadCurrentUser } from "@/lib/firebase/auth";
import { toast } from "@/components/ui/toast";

export function VerifyEmailPage() {
  const { t } = useTranslation();
  const { user, isEmailVerified, isPending, refresh } = useAuth();
  const navigate = useNavigate();
  const [sending, setSending] = useState(false);

  // Poll for verification state changes.
  useEffect(() => {
    if (isEmailVerified) {
      // Refresh the profile and navigate to the right place.
      void refresh();
      if (isPending) {
        navigate("/auth/pending", { replace: true });
      } else {
        navigate("/auth/sign-in", { replace: true });
      }
    }
    const interval = setInterval(async () => {
      await reloadCurrentUser();
      void refresh();
    }, 5000);
    return () => clearInterval(interval);
  }, [isEmailVerified, isPending, navigate, refresh]);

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
    <div className="text-center">
      <div className="mx-auto w-fit rounded-full bg-honey-500/10 p-4">
        <MailCheck className="h-8 w-8 text-honey-600" />
      </div>
      <h1 className="mt-4 font-display text-2xl font-bold">{t("auth.verifyEmailTitle")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("auth.verifyEmailSubtitle")}</p>
      <p className="mt-3 text-sm text-muted-foreground">{t("auth.checkInbox")}</p>
      {user?.email && (
        <p className="mt-2 text-xs text-muted-foreground">Sent to: <span className="font-medium">{user.email}</span></p>
      )}
      <div className="mt-6 flex flex-col gap-3">
        <Button onClick={onResend} disabled={sending} variant="outline">
          <RefreshCw className={`h-4 w-4 ${sending ? "animate-spin" : ""}`} />
          {sending ? t("common.sending") : t("auth.resendVerification")}
        </Button>
        <Button asChild variant="ghost">
          <Link to="/auth/sign-in">{t("auth.backToSignIn")}</Link>
        </Button>
      </div>
    </div>
  );
}
