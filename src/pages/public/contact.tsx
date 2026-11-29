import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send, CheckCircle2 } from "lucide-react";
import { contactSchema, type ContactInput } from "@/lib/validation";
import { createContactMessage } from "@/lib/firebase/repositories/contact";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export function ContactPage() {
  const { t } = useTranslation();
  const [submittedRecently, setSubmittedRecently] = useState(false);
  const [success, setSuccess] = useState(false);

  const form = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", organization: "", subject: "", message: "" },
  });

  const onSubmit = async (values: ContactInput) => {
    if (submittedRecently) {
      toast({
        title: t("contact.duplicateTitle"),
        description: t("contact.duplicateBody"),
        variant: "warning",
      });
      return;
    }
    try {
      await createContactMessage(values);
      setSuccess(true);
      setSubmittedRecently(true);
      // Reset duplicate-protection window after 60s.
      setTimeout(() => setSubmittedRecently(false), 60000);
      form.reset();
      toast({
        title: t("contact.successTitle"),
        description: t("contact.successBody"),
        variant: "success",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.generic");
      toast({ title: t("errors.generic"), description: msg, variant: "error" });
    }
  };

  return (
    <div className="py-20">
      <div className="container-tight">
        <div className="mb-10 text-center">
          <h1 className="font-display text-4xl font-bold md:text-5xl">{t("contact.title")}</h1>
          <p className="mt-4 text-muted-foreground">{t("contact.subtitle")}</p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-8">
            {success ? (
              <div className="flex flex-col items-center text-center py-6">
                <div className="rounded-full bg-emerald-100 p-4">
                  <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                </div>
                <h2 className="mt-4 font-display text-xl font-semibold">{t("contact.successTitle")}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{t("contact.successBody")}</p>
                <Button
                  variant="outline"
                  className="mt-6"
                  onClick={() => setSuccess(false)}
                >
                  {t("common.back")}
                </Button>
              </div>
            ) : (
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <Field label={t("contact.name")} error={form.formState.errors.name?.message}>
                  <Input {...form.register("name")} />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t("contact.email")} error={form.formState.errors.email?.message}>
                    <Input type="email" {...form.register("email")} />
                  </Field>
                  <Field label={t("contact.organization")} optional>
                    <Input {...form.register("organization")} />
                  </Field>
                </div>
                <Field label={t("contact.subject")} error={form.formState.errors.subject?.message}>
                  <Input {...form.register("subject")} />
                </Field>
                <Field label={t("contact.message")} error={form.formState.errors.message?.message}>
                  <Textarea rows={6} {...form.register("message")} />
                </Field>
                <Button
                  type="submit"
                  size="lg"
                  disabled={form.formState.isSubmitting}
                  className="w-full"
                >
                  {form.formState.isSubmitting ? (
                    t("common.sending")
                  ) : (
                    <>
                      <Send className="h-4 w-4" /> {t("contact.submit")}
                    </>
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  optional,
  children,
}: {
  label: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="flex items-center gap-1.5">
        {label}
        {optional && <span className="text-xs text-muted-foreground">optional</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
