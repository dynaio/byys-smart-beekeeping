import { useState } from "react";
import { NavLink, Outlet, useNavigate, Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import {
  Menu,
  X,
  LogOut,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthProvider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/common/logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { LanguageSwitcher } from "@/components/common/language-switcher";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { initials } from "@/lib/utils";

export interface NavItem {
  to: string;
  labelKey: string;
  icon: LucideIcon;
  end?: boolean;
}

interface DashboardLayoutProps {
  navItems: NavItem[];
  brandTitleKey: string;
  accentBadge?: { label: string; variant: "default" | "honey" | "warning" };
}

export function DashboardLayout({ navItems, brandTitleKey, accentBadge }: DashboardLayoutProps) {
  const { t } = useTranslation();
  const { profile, signOut, isBeekeeper, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      // Clear cached user-scoped data BEFORE signing out, so that any
      // stale data is gone if the user immediately navigates back.
      queryClient.removeQueries({ queryKey: ["beekeeper"] });
      queryClient.removeQueries({ queryKey: ["admin"] });
      queryClient.clear();
      // End the authenticated session via the cloud service.
      await signOut();
    } catch (err) {
      console.error("[BYYS] Sign-out error:", err);
    } finally {
      setSigningOut(false);
      // Redirect to the public home page, replacing history so the user
      // cannot use the browser Back button to return to a protected page.
      navigate("/", { replace: true, state: { from: location.pathname } });
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 border-b border-border px-4">
        <Link to="/" className="flex items-center gap-2">
          <img src="/icons/website-logo.png" alt="" className="h-8 w-auto rounded-md" />
        </Link>
        <div className="flex flex-col">
          <span className="font-display text-sm font-bold leading-none">BYYS</span>
          <span className="text-[10px] text-muted-foreground">{t(brandTitleKey)}</span>
        </div>
        {accentBadge && (
          <Badge variant={accentBadge.variant} className="ms-auto text-[10px]">
            {accentBadge.label}
          </Badge>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-3" aria-label={t(brandTitleKey)}>
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-honey-500/10 text-honey-700 dark:text-honey-300"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground",
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{t(item.labelKey)}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-border p-3">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-muted-foreground hover:bg-accent"
        >
          <Logo variant="mark" className="!p-0" />
          <span>{t("nav.backToSite")}</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar — uses logical positioning (start) so RTL flips it automatically */}
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 border-e border-border bg-card lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm animate-fade-in-fast"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute start-0 top-0 bottom-0 w-72 max-w-[85vw] bg-card border-e border-border shadow-xl animate-fade-in">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute end-3 top-3 z-10 rounded-md p-2 hover:bg-accent"
              aria-label={t("common.close")}
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main — uses logical padding (ps) so RTL flips automatically */}
      <div className="lg:ps-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md lg:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label={t("nav.openMenu")}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex-1" />
          <LanguageSwitcher />
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2">
                <Avatar className="h-7 w-7">
                  <AvatarFallback className="text-[10px]">
                    {initials(profile?.displayName)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:inline text-sm font-medium">
                  {profile?.displayName ?? t("nav.account")}
                </span>
                <ChevronDown className="h-3 w-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <p className="text-sm font-semibold leading-none truncate max-w-[200px]">
                  {profile?.displayName}
                </p>
                <p className="text-xs text-muted-foreground mt-1 truncate max-w-[200px]">
                  {profile?.email}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {isAdmin && <Badge variant="honey">{t("admin.title")}</Badge>}
                  {isBeekeeper && <Badge>{t("beekeeper.title")}</Badge>}
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleSignOut}
                className="gap-2 text-destructive"
                disabled={signingOut}
              >
                <LogOut className="h-4 w-4" /> {t("nav.signOut")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
