import { Suspense, useEffect } from "react";
import {
  createBrowserRouter,
  RouterProvider,
  useLocation,
  useNavigationType,
  Outlet,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PublicLayout } from "@/components/layout/public-layout";
import {
  AuthLayout,
  RequireAuth,
  RequireAdmin,
  RequireActiveBeekeeper,
  PublicOnly,
} from "@/components/layout/auth-layout";
import { ErrorBoundary } from "@/components/common/error-boundary";
import { RouteErrorBoundary } from "@/components/common/route-error-boundary";
import { Toaster } from "@/components/ui/toast";
import { AuthProvider } from "@/contexts/AuthProvider";
import { ThemeProvider } from "@/contexts/ThemeProvider";
import { LocaleProvider } from "@/contexts/LocaleProvider";
import { FullScreenLoader } from "@/components/layout/auth-layout";
import { lazyWithRetry, clearChunkReloadFlag } from "@/lib/utils/lazy-with-retry";
import "@/locales";

// Public pages — Home is eager (most likely first paint).
import { HomePage } from "@/pages/public/home";
import { NotFoundPage, SetupErrorPage } from "@/pages/public/not-found";

// Lazy-loaded pages — wrapped with retry so a stale-asset failure
// triggers exactly one automatic reload, then falls back to a
// friendly route error UI.
const AboutPage = lazyWithRetry(() => import("@/pages/public/about").then((m) => ({ default: m.AboutPage })));
const TechnologyPage = lazyWithRetry(() => import("@/pages/public/technology").then((m) => ({ default: m.TechnologyPage })));
const SolutionsPage = lazyWithRetry(() => import("@/pages/public/solutions").then((m) => ({ default: m.SolutionsPage })));
const RoadmapPage = lazyWithRetry(() => import("@/pages/public/roadmap").then((m) => ({ default: m.RoadmapPage })));
const FaqPage = lazyWithRetry(() => import("@/pages/public/faq").then((m) => ({ default: m.FaqPage })));
const ContactPage = lazyWithRetry(() => import("@/pages/public/contact").then((m) => ({ default: m.ContactPage })));
const PrivacyPage = lazyWithRetry(() => import("@/pages/public/privacy").then((m) => ({ default: m.PrivacyPage })));

// Auth pages
const SignInPage = lazyWithRetry(() => import("@/pages/auth/sign-in").then((m) => ({ default: m.SignInPage })));
const RegisterPage = lazyWithRetry(() => import("@/pages/auth/register").then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazyWithRetry(() => import("@/pages/auth/forgot-password").then((m) => ({ default: m.ForgotPasswordPage })));
const VerifyEmailPage = lazyWithRetry(() => import("@/pages/auth/verify-email").then((m) => ({ default: m.VerifyEmailPage })));
const PendingPage = lazyWithRetry(() => import("@/pages/auth/pending").then((m) => ({ default: m.PendingPage })));
const SuspendedPage = lazyWithRetry(() => import("@/pages/auth/suspended").then((m) => ({ default: m.SuspendedPage })));

// Admin dashboard
const AdminLayout = lazyWithRetry(() => import("@/components/layout/admin-layout").then((m) => ({ default: m.AdminLayout })));
const AdminOverview = lazyWithRetry(() => import("@/pages/admin/overview").then((m) => ({ default: m.AdminOverview })));
const AdminBeekeepers = lazyWithRetry(() => import("@/pages/admin/beekeepers").then((m) => ({ default: m.AdminBeekeepers })));
const AdminCms = lazyWithRetry(() => import("@/pages/admin/cms").then((m) => ({ default: m.AdminCms })));
const AdminFaqs = lazyWithRetry(() => import("@/pages/admin/faqs").then((m) => ({ default: m.AdminFaqs })));
const AdminMessages = lazyWithRetry(() => import("@/pages/admin/messages").then((m) => ({ default: m.AdminMessages })));
const AdminNewsletter = lazyWithRetry(() => import("@/pages/admin/newsletter").then((m) => ({ default: m.AdminNewsletter })));
const AdminMedia = lazyWithRetry(() => import("@/pages/admin/media").then((m) => ({ default: m.AdminMedia })));
const AdminSettings = lazyWithRetry(() => import("@/pages/admin/settings").then((m) => ({ default: m.AdminSettings })));
const AdminAudit = lazyWithRetry(() => import("@/pages/admin/audit").then((m) => ({ default: m.AdminAudit })));

// Beekeeper dashboard
const BeekeeperLayout = lazyWithRetry(() => import("@/components/layout/beekeeper-layout").then((m) => ({ default: m.BeekeeperLayout })));
const BeekeeperOverview = lazyWithRetry(() => import("@/pages/beekeeper/overview").then((m) => ({ default: m.BeekeeperOverview })));
const BeekeeperApiaries = lazyWithRetry(() => import("@/pages/beekeeper/apiaries").then((m) => ({ default: m.BeekeeperApiaries })));
const BeekeeperHives = lazyWithRetry(() => import("@/pages/beekeeper/hives").then((m) => ({ default: m.BeekeeperHives })));
const BeekeeperMonitoring = lazyWithRetry(() => import("@/pages/beekeeper/monitoring").then((m) => ({ default: m.BeekeeperMonitoring })));
const BeekeeperAlerts = lazyWithRetry(() => import("@/pages/beekeeper/alerts").then((m) => ({ default: m.BeekeeperAlerts })));
const BeekeeperReports = lazyWithRetry(() => import("@/pages/beekeeper/reports").then((m) => ({ default: m.BeekeeperReports })));
const ProfileEditor = lazyWithRetry(() => import("@/components/forms/profile-editor").then((m) => ({ default: m.ProfileEditor })));

// Lazy wrapper — Suspense + page transition.
function Lazy({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<FullScreenLoader />}>{children}</Suspense>;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * Scrolls to top on navigation type changes (PUSH/REPLACE) so users land
 * at the top of the new page rather than the scroll position of the
 * previous page. Also clears the chunk-reload flag after a successful
 * navigation so a future dynamic-import failure can still trigger the
 * one-shot automatic reload.
 */
function NavigationEffects() {
  const location = useLocation();
  const navType = useNavigationType();
  useEffect(() => {
    if (navType !== "POP") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
    clearChunkReloadFlag();
  }, [location.pathname, navType]);
  return <Outlet />;
}

function buildRouter() {
  try {
    return createBrowserRouter([
      {
        // Root errorElement catches any error that escapes a child route,
        // including "Failed to fetch dynamically imported module".
        errorElement: <RouteErrorBoundary />,
        element: <NavigationEffects />,
        children: [
          {
            element: <PublicLayout />,
            children: [
              { path: "/", element: <HomePage /> },
              { path: "/about", element: <Lazy><AboutPage /></Lazy> },
              { path: "/technology", element: <Lazy><TechnologyPage /></Lazy> },
              { path: "/solutions", element: <Lazy><SolutionsPage /></Lazy> },
              { path: "/roadmap", element: <Lazy><RoadmapPage /></Lazy> },
              { path: "/faq", element: <Lazy><FaqPage /></Lazy> },
              { path: "/contact", element: <Lazy><ContactPage /></Lazy> },
              { path: "/privacy", element: <Lazy><PrivacyPage /></Lazy> },
            ],
          },
          {
            element: <PublicOnly><AuthLayout /></PublicOnly>,
            children: [
              { path: "/auth/sign-in", element: <Lazy><SignInPage /></Lazy> },
              { path: "/auth/register", element: <Lazy><RegisterPage /></Lazy> },
              { path: "/auth/forgot-password", element: <Lazy><ForgotPasswordPage /></Lazy> },
            ],
          },
          { path: "/auth/verify-email", element: <RequireAuth><Lazy><VerifyEmailPage /></Lazy></RequireAuth> },
          { path: "/auth/pending", element: <RequireAuth><Lazy><PendingPage /></Lazy></RequireAuth> },
          { path: "/auth/suspended", element: <RequireAuth><Lazy><SuspendedPage /></Lazy></RequireAuth> },
          {
            element: <RequireAdmin><Lazy><AdminLayout /></Lazy></RequireAdmin>,
            children: [
              { path: "/admin", element: <Lazy><AdminOverview /></Lazy> },
              { path: "/admin/beekeepers", element: <Lazy><AdminBeekeepers /></Lazy> },
              { path: "/admin/cms", element: <Lazy><AdminCms /></Lazy> },
              { path: "/admin/faqs", element: <Lazy><AdminFaqs /></Lazy> },
              { path: "/admin/messages", element: <Lazy><AdminMessages /></Lazy> },
              { path: "/admin/newsletter", element: <Lazy><AdminNewsletter /></Lazy> },
              { path: "/admin/media", element: <Lazy><AdminMedia /></Lazy> },
              { path: "/admin/settings", element: <Lazy><AdminSettings /></Lazy> },
              { path: "/admin/audit", element: <Lazy><AdminAudit /></Lazy> },
              { path: "/admin/profile", element: <Lazy><ProfileEditor /></Lazy> },
            ],
          },
          {
            element: <RequireActiveBeekeeper><Lazy><BeekeeperLayout /></Lazy></RequireActiveBeekeeper>,
            children: [
              { path: "/beekeeper", element: <Lazy><BeekeeperOverview /></Lazy> },
              { path: "/beekeeper/apiaries", element: <Lazy><BeekeeperApiaries /></Lazy> },
              { path: "/beekeeper/hives", element: <Lazy><BeekeeperHives /></Lazy> },
              { path: "/beekeeper/monitoring", element: <Lazy><BeekeeperMonitoring /></Lazy> },
              { path: "/beekeeper/alerts", element: <Lazy><BeekeeperAlerts /></Lazy> },
              { path: "/beekeeper/reports", element: <Lazy><BeekeeperReports /></Lazy> },
              { path: "/beekeeper/profile", element: <Lazy><ProfileEditor /></Lazy> },
              { path: "/beekeeper/settings", element: <Lazy><ProfileEditor /></Lazy> },
            ],
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ]);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error.";
    return createBrowserRouter([
      { path: "*", element: <SetupErrorPage message={message} /> },
    ]);
  }
}

export function App() {
  const router = buildRouter();
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LocaleProvider>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <RouterProvider router={router} />
              <Toaster />
            </AuthProvider>
          </QueryClientProvider>
        </LocaleProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
