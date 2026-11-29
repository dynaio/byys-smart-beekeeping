import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Mail, Twitter, Linkedin, Github, Instagram, Send } from "lucide-react";
import { Logo } from "@/components/common/logo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { subscribeEmail } from "@/lib/firebase/repositories/newsletter";
import { toast } from "@/components/ui/toast";
import { newsletterSchema } from "@/lib/validation";

export function PublicFooter() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = newsletterSchema.safeParse({ email });
    if (!parsed.success) {
      toast({
        title: t("errors.generic"),
        description: parsed.error.issues[0]?.message,
        variant: "error",
      });
      return;
    }
    setSubmitting(true);
    try {
      await subscribeEmail(parsed.data.email, "footer");
      toast({
        title: t("footer.subscribe"),
        description: t("contact.successBody"),
        variant: "success",
      });
      setEmail("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.generic");
      toast({ title: t("errors.generic"), description: msg, variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-border bg-navy-950 text-navy-100">
      <div className="container-wide grid grid-cols-1 gap-10 py-12 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="bg-white inline-block rounded-md p-2 mb-4">
            <img src="/icons/website-logo.png" alt="BYYS" className="h-10 w-auto" />
          </div>
          <p className="text-sm text-navy-200 max-w-sm">{t("home.introBody")}</p>
          <p className="mt-4 text-xs text-navy-300">{t("footer.cloudPowered")}</p>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-honey-300">{t("footer.product")}</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/technology" className="hover:text-white transition-colors">{t("nav.technology")}</Link></li>
            <li><Link to="/solutions" className="hover:text-white transition-colors">{t("nav.solutions")}</Link></li>
            <li><Link to="/roadmap" className="hover:text-white transition-colors">{t("nav.roadmap")}</Link></li>
            <li><Link to="/faq" className="hover:text-white transition-colors">{t("nav.faq")}</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-honey-300">{t("footer.legal")}</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/privacy" className="hover:text-white transition-colors">{t("nav.privacy")}</Link></li>
            <li><Link to="/about" className="hover:text-white transition-colors">{t("nav.about")}</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">{t("nav.contact")}</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-honey-300">{t("footer.newsletter")}</p>
          <p className="mt-3 text-sm text-navy-200">{t("footer.newsletterBody")}</p>
          <form onSubmit={onSubscribe} className="mt-3 flex gap-2" noValidate>
            <Input
              type="email"
              autoComplete="email"
              placeholder={t("auth.email")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-navy-900 border-navy-700 text-white placeholder:text-navy-400"
              required
              aria-label={t("auth.email")}
            />
            <Button type="submit" size="icon" disabled={submitting} aria-label={t("footer.subscribe")}>
              <Send className="h-4 w-4 rtl-flip" />
            </Button>
          </form>
          <div className="mt-4 flex gap-2">
            <a href="https://twitter.com" target="_blank" rel="noreferrer noopener" aria-label="Twitter" className="rounded-md p-2 bg-navy-800 hover:bg-honey-500 hover:text-navy-950 transition-colors">
              <Twitter className="h-4 w-4" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer noopener" aria-label="LinkedIn" className="rounded-md p-2 bg-navy-800 hover:bg-honey-500 hover:text-navy-950 transition-colors">
              <Linkedin className="h-4 w-4" />
            </a>
            <a href="https://github.com" target="_blank" rel="noreferrer noopener" aria-label="GitHub" className="rounded-md p-2 bg-navy-800 hover:bg-honey-500 hover:text-navy-950 transition-colors">
              <Github className="h-4 w-4" />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer noopener" aria-label="Instagram" className="rounded-md p-2 bg-navy-800 hover:bg-honey-500 hover:text-navy-950 transition-colors">
              <Instagram className="h-4 w-4" />
            </a>
            <a href="mailto:contact@byysdz.example" aria-label={t("nav.contact")} className="rounded-md p-2 bg-navy-800 hover:bg-honey-500 hover:text-navy-950 transition-colors">
              <Mail className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-navy-800">
        <div className="container-wide flex flex-col items-center justify-between py-4 text-xs text-navy-300 sm:flex-row">
          <p className="text-center sm:text-start">
            © {new Date().getFullYear()} BYYS — {t("brand.tagline")}. {t("footer.rights")}
          </p>
          <p className="mt-2 sm:mt-0">{t("footer.cloudPowered")}</p>
        </div>
      </div>
    </footer>
  );
}
