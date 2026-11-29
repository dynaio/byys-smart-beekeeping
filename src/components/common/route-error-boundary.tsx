import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { useRouteError, useNavigate, Link } from "react-router-dom";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { clearChunkReloadFlag } from "@/lib/utils/lazy-with-retry";

/**
 * Route-level error boundary used via `errorElement` on the root route.
 *
 * Handles "error loading dynamically imported module" gracefully: shows a
 * friendly recovery UI with a "Reload" button (which performs a hard
 * reload of the current URL — fetching the latest index.html and its
 * matching asset references), plus a link back to the home page.
 */
export function RouteErrorBoundary() {
  const error = useRouteError() as { message?: string; name?: string } | undefined;
  const navigate = useNavigate();
  const { t } = useTranslation();

  // Clear the chunk-reload flag once we successfully render the error UI
  // — that way a *future* dynamic-import failure can still trigger the
  // one-shot automatic reload.
  useEffect(() => {
    clearChunkReloadFlag();
  }, []);

  const isChunkLoadError =
    error?.message?.includes("Failed to fetch dynamically imported module") ||
    error?.message?.includes("error loading dynamically imported module") ||
    error?.name === "ChunkLoadError";

  const handleReload = () => {
    // Hard reload — bypasses cache for the HTML document so the new
    // asset hashes are picked up.
    window.location.href = window.location.pathname + window.location.search + window.location.hash;
  };

  const handleHome = () => {
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-6 text-center bg-background animate-fade-in">
      <div className="mx-auto w-fit rounded-full bg-honey-500/10 p-5">
        <AlertTriangle className="h-10 w-10 text-honey-600" />
      </div>
      <div className="max-w-md">
        <h1 className="font-display text-2xl font-bold">
          {isChunkLoadError ? t("errors.chunkLoadTitle") : t("errors.genericTitle")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isChunkLoadError ? t("errors.chunkLoadBody") : (error?.message ?? t("errors.generic"))}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          onClick={handleReload}
          className="inline-flex items-center gap-2 rounded-md bg-honey-500 px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-honey-400 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          {t("errors.reload")}
        </button>
        <Link
          to="/"
          onClick={handleHome}
          className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-2.5 text-sm font-medium hover:bg-accent transition-colors"
        >
          <Home className="h-4 w-4" />
          {t("common.back")}
        </Link>
      </div>
    </div>
  );
}
