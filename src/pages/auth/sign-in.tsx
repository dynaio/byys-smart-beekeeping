import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validation";
import { signIn } from "@/lib/firebase/auth";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthProvider";

export function SignInPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { profile, isAdmin, isBeekeeper, isActive, isPending } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginInput) => {
    setSubmitting(true);
    try {
      await signIn(values.email, values.password);
      toast({ title: t("auth.signInTitle"), variant: "success" });
      // The auth listener + router guards will redirect based on role.
    } catch (err) {
      const code = (err as { code?: string })?.code ?? "errors.generic";
      const message = t(`errors.firebase.${code}`, { defaultValue: t("errors.generic") });
      toast({ title: t("errors.generic"), description: message, variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  // If already signed in, redirect via router guards (handled by PublicOnly).
  // Show contextual hints if a profile is loaded.
  const redirectHint = profile
    ? isAdmin
      ? "/admin"
      : isBeekeeper && isActive
        ? "/beekeeper"
        : isBeekeeper && isPending
          ? "/auth/pending"
          : null
    : null;

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold">{t("auth.signInTitle")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("auth.signInSubtitle")}</p>
      </div>

      {redirectHint && (
        <div className="mb-4 rounded-md border border-honey-200 bg-honey-50 p-3 text-sm text-honey-900 dark:bg-honey-900/20 dark:text-honey-200 dark:border-honey-800">
          {t("auth.alreadySignedIn")}{" "}
          <Link to={redirectHint} className="font-semibold underline">
            {t("auth.continueToDashboard")}
          </Link>
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate autoComplete="on">
        <div className="space-y-1.5">
          <Label htmlFor="email">{t("auth.email")}</Label>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            spellCheck={false}
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">{t("auth.password")}</Label>
            <Link to="/auth/forgot-password" className="text-xs text-honey-600 hover:underline">
              {t("auth.forgotPassword")}
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            maxLength={256}
            {...form.register("password")}
          />
          {form.formState.errors.password && (
            <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
          )}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? (
            t("common.sending")
          ) : (
            <>
              <LogIn className="h-4 w-4" /> {t("auth.signInCta")}
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("auth.noAccount")}{" "}
        <Link to="/auth/register" className="font-semibold text-honey-600 hover:underline">
          {t("auth.registerCta")}
        </Link>
      </p>
    </div>
  );
}
