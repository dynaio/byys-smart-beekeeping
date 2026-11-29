import { lazy, ComponentType } from "react";

/**
 * Wraps a dynamic import so that a single retry is attempted before
 * surfacing the failure to React's Suspense / ErrorBoundary.
 *
 * The "error loading dynamically imported module" error almost always
 * happens when a new deployment ships with fresh hashed asset filenames
 * while the user's browser still holds a stale `index.html` referencing
 * the old (now-404) chunk. Retrying once will reload `index.html` (because
 * the import URL is resolved through the document), and if the import
 * still fails we let the route-level errorElement take over with a
 * friendly "Reload" button.
 *
 * To avoid an infinite reload loop, we mark a sessionStorage flag once
 * a full page reload has been triggered, and we clear it on the next
 * successful navigation.
 */
const RELOAD_FLAG = "byys:chunk-reload";

export function lazyWithRetry<T extends ComponentType<unknown>>(
  factory: () => Promise<{ default: T }>,
): React.LazyExoticComponent<T> {
  return lazy(() =>
    factory().catch((err: unknown) => {
      // Only attempt the automatic reload once per session to avoid loops.
      const alreadyReloaded = sessionStorage.getItem(RELOAD_FLAG) === "1";
      if (!alreadyReloaded && typeof window !== "undefined") {
        sessionStorage.setItem(RELOAD_FLAG, "1");
        // Brief delay so the current error boundary can mount before reload.
        setTimeout(() => {
          window.location.reload();
        }, 250);
      }
      // Re-throw so the route errorElement / ErrorBoundary can render.
      throw err;
    }),
  );
}

/**
 * Clear the "already reloaded" flag. Call this after a successful
 * navigation to a route that loaded without errors, so that a future
 * failure on another route can still trigger a single retry.
 */
export function clearChunkReloadFlag(): void {
  try {
    sessionStorage.removeItem(RELOAD_FLAG);
  } catch {
    /* ignore */
  }
}
