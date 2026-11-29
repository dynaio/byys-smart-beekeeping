import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Mail } from "lucide-react";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validation";
import { resetPassword } from "@/lib/firebase/auth";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [sent, setSent] = useState(false);

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordInput) => {
    try {
      await resetPassword(values.email);
      setSent(true);
      toast({ title: t("auth.sendResetEmail"), description: t("auth.checkInbox"), variant: "success" });
    } catch (err) {
      const code = (err as { code?: string })?.code ?? "errors.generic";
      const message = t(`errors.firebase.${code}`, { defaultValue: t("errors.generic") });
      toast({ title: t("errors.generic"), description: message, variant: "error" });
    }
  };

  if (sent) {
    return (
      <div className="text-center">
        <div className="mx-auto w-fit rounded-full bg-honey-500/10 p-4">
          <Mail className="h-8 w-8 text-honey-600" />
        </div>
        <h1 className="mt-4 font-display text-xl font-bold">{t("auth.sendResetEmail")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("auth.checkInbox")}</p>
        <Button asChild variant="outline" className="mt-6">
          <Link to="/auth/sign-in">{t("auth.backToSignIn")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold">{t("auth.resetPasswordTitle")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("auth.resetPasswordSubtitle")}</p>
      </div>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">{t("auth.email")}</Label>
          <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
          {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? t("common.sending") : t("auth.sendResetEmail")}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link to="/auth/sign-in" className="font-semibold text-honey-600 hover:underline">
          {t("auth.backToSignIn")}
        </Link>
      </p>
    </div>
  );
}
