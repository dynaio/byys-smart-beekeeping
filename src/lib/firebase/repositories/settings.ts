// Site settings, media assets, audit logs repositories
import { getById, update, createWithId, getAll, remove, where, orderBy } from "../firestore";
import type { SiteSettings, MediaAsset, AuditLog, AuditAction } from "../../../types";

const SETTINGS = "siteSettings";
const MEDIA = "mediaAssets";
const AUDIT = "auditLogs";

// ---- Settings ----
export async function getSiteSettings(): Promise<SiteSettings | null> {
  const s = await getById<SiteSettings>(SETTINGS, "main");
  if (s) return s;
  // Return sensible defaults if no settings exist yet (without writing).
  return {
    id: "main",
    siteName: "BYYS — Smart Beekeeping Intelligence",
    logoUrl: "/icons/website-logo.png",
    contactEmail: "contact@byysdz.example",
    socialLinks: {},
    defaultLanguage: "en",
    seoTitle: "BYYS — Smart Beekeeping Intelligence",
    seoDescription:
      "AI-powered IoT monitoring for modern apiaries. Built for beekeepers, researchers, and pollinator stewards.",
    footerText: "BYYS — Smart Beekeeping Intelligence",
  };
}
export async function saveSiteSettings(patch: Partial<SiteSettings>): Promise<void> {
  // Use merge to upsert into "main" document.
  await createWithId(SETTINGS, "main", patch as Record<string, unknown>);
  await update(SETTINGS, "main", patch);
}

// ---- Media ----
export async function listMedia(): Promise<MediaAsset[]> {
  return getAll<MediaAsset>(MEDIA, [orderBy("createdAt", "desc")]);
}
export async function createMedia(m: Omit<MediaAsset, "id" | "createdAt" | "updatedAt">): Promise<string> {
  const id = crypto.randomUUID();
  await createWithId(MEDIA, id, m);
  return id;
}
export async function updateMedia(id: string, patch: Partial<MediaAsset>): Promise<void> {
  await update(MEDIA, id, patch);
}
export async function deleteMedia(id: string): Promise<void> {
  await remove(MEDIA, id);
}

// ---- Audit logs (append-only) ----
export async function logAction(input: {
  actorUid: string;
  actorEmail?: string;
  action: AuditAction;
  target?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
}): Promise<string> {
  const id = crypto.randomUUID();
  await createWithId(AUDIT, id, {
    actorUid: input.actorUid,
    actorEmail: input.actorEmail ?? "",
    action: input.action,
    target: input.target ?? "",
    targetId: input.targetId ?? "",
    metadata: input.metadata ?? {},
  });
  return id;
}
export async function listAuditLogs(action?: AuditAction): Promise<AuditLog[]> {
  const constraints = [];
  if (action) constraints.push(where("action", "==", action));
  constraints.push(orderBy("createdAt", "desc"));
  return getAll<AuditLog>(AUDIT, constraints);
}
