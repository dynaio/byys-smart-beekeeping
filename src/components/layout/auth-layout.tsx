import { Outlet, Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthProvider";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/common/logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { LanguageSwitcher } from "@/components/common/language-switcher";
import { useTranslation } from "react-i18next";

export function AuthLayout() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Brand panel */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-navy-950 text-white overflow-hidden">
        <div className="absolute inset-0 grid-hex opacity-30" />
        <div className="absolute -bottom-32 -end-32 h-96 w-96 rounded-full bg-honey-500/20 blur-3xl" />
        <div className="absolute -top-20 -start-20 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="relative z-10">
          <Logo />
        </div>
        <div className="relative z-10 max-w-md">
          <p className="text-honey-300 text-sm font-semibold uppercase tracking-widest">
            {t("home.heroEyebrow")}
          </p>
          <h1 className="mt-4 font-display text-3xl font-bold leading-tight">
            {t("home.heroTitle")}
          </h1>
          <p className="mt-4 text-navy-200">{t("home.heroSubtitle")}</p>
        </div>
        <p className="relative z-10 text-xs text-navy-300">© {new Date().getFullYear()} BYYS</p>
      </div>

      {/* Form panel */}
      <div className="flex flex-col">
        <div className="flex items-center justify-between p-4">
          <Link to="/" className="lg:hidden">
            <Logo />
          </Link>
          <div className="ms-auto flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center p-6">
          <Card className="w-full max-w-md shadow-xl animate-fade-in">
            <CardContent className="p-8">
              <Outlet />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Route guards
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { status, isAuthenticated } = useAuth();
  const location = useLocation();
  if (status === "loading") return <FullScreenLoader />;
  if (!isAuthenticated) {
    return <Navigate to="/auth/sign-in" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { status, isAdmin, isSuspended } = useAuth();
  const location = useLocation();
  if (status === "loading") return <FullScreenLoader />;
  if (!isAuthenticated(status)) {
    return <Navigate to="/auth/sign-in" replace state={{ from: location.pathname }} />;
  }
  if (isSuspended) return <Navigate to="/auth/suspended" replace />;
  if (!isAdmin) return <Navigate to="/beekeeper" replace />;
  return <>{children}</>;
}

export function RequireActiveBeekeeper({ children }: { children: React.ReactNode }) {
  const { status, isAdmin, isBeekeeper, isActive, isPending, isSuspended } = useAuth();
  if (status === "loading") return <FullScreenLoader />;
  if (!isAuthenticated(status)) {
    return <Navigate to="/auth/sign-in" replace />;
  }
  if (isAdmin) return <Navigate to="/admin" replace />;
  if (isSuspended) return <Navigate to="/auth/suspended" replace />;
  if (isBeekeeper && isPending) return <Navigate to="/auth/pending" replace />;
  if (isBeekeeper && !isActive) return <Navigate to="/auth/pending" replace />;
  return <>{children}</>;
}

// Public-only: redirect already-signed-in users away from auth pages.
export function PublicOnly({ children }: { children: React.ReactNode }) {
  const { status, isAuthenticated, isAdmin, isBeekeeper, isActive, isPending } = useAuth();
  if (status === "loading") return <FullScreenLoader />;
  if (isAuthenticated) {
    if (isAdmin) return <Navigate to="/admin" replace />;
    if (isBeekeeper && isActive) return <Navigate to="/beekeeper" replace />;
    if (isBeekeeper && isPending) return <Navigate to="/auth/pending" replace />;
  }
  return <>{children}</>;
}

function isAuthenticated(status: string): boolean {
  return status === "authenticated";
}

export function FullScreenLoader() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 rounded-full border-2 border-honey-500/20" />
        <div className="absolute inset-0 rounded-full border-2 border-honey-500 border-t-transparent animate-spin" />
      </div>
      <p className="text-sm text-muted-foreground animate-pulse">Loading…</p>
    </div>
  );
}
