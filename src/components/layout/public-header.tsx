import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, LogIn, UserPlus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Logo } from "@/components/common/logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { LanguageSwitcher } from "@/components/common/language-switcher";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthProvider";

export function PublicHeader() {
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, isAdmin, isBeekeeper, isActive } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { to: "/", label: t("nav.home") },
    { to: "/about", label: t("nav.about") },
    { to: "/technology", label: t("nav.technology") },
    { to: "/solutions", label: t("nav.solutions") },
    { to: "/roadmap", label: t("nav.roadmap") },
    { to: "/faq", label: t("nav.faq") },
    { to: "/contact", label: t("nav.contact") },
  ];

  const dashboardPath = isAdmin
    ? "/admin"
    : isBeekeeper && isActive
      ? "/beekeeper"
      : null;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-md transition-colors">
      <div className="container-wide flex h-16 items-center justify-between gap-4">
        <Logo />

        {/* Desktop nav — uses logical positioning so RTL flips automatically */}
        <nav className="hidden lg:flex items-center gap-1" aria-label={t("nav.mainNav")}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground hover:bg-accent/60",
                  isActive && "text-foreground bg-accent/40",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <ThemeToggle />
          {isAuthenticated && dashboardPath ? (
            <Button size="sm" onClick={() => navigate(dashboardPath)} className="ms-1 hidden sm:inline-flex">
              {t("nav.dashboard")}
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/auth/sign-in">
                  <LogIn className="h-4 w-4" /> {t("nav.signIn")}
                </Link>
              </Button>
              <Button asChild size="sm" className="hidden sm:inline-flex">
                <Link to="/auth/register">
                  <UserPlus className="h-4 w-4" /> {t("nav.getStarted")}
                </Link>
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={t("nav.toggleMenu")}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile nav drawer — slides in from the start edge */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-background animate-fade-in-fast">
          <nav className="container-wide flex flex-col py-3" aria-label={t("nav.mainNav")}>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors",
                    isActive && "text-foreground bg-accent/40",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-3 flex flex-col gap-2 px-3">
              {isAuthenticated && dashboardPath ? (
                <Button size="sm" onClick={() => navigate(dashboardPath)}>
                  {t("nav.dashboard")}
                </Button>
              ) : (
                <>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/auth/sign-in" onClick={() => setMobileOpen(false)}>
                      <LogIn className="h-4 w-4" /> {t("nav.signIn")}
                    </Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link to="/auth/register" onClick={() => setMobileOpen(false)}>
                      <UserPlus className="h-4 w-4" /> {t("nav.getStarted")}
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
