// CMS repositories — pages and content sections.
import { getAll, getById, update, createWithId, remove, where, orderBy } from "../firestore";
import type { Page, ContentSection } from "../../../types";

const PAGES = "pages";
const SECTIONS = "contentSections";

// ---- Pages ----
export async function getPublishedPageBySlug(slug: string): Promise<Page | null> {
  const pages = await getAll<Page>(PAGES, [where("slug", "==", slug), where("published", "==", true), orderBy("order", "asc")]);
  return pages[0] ?? null;
}
export async function getPages(): Promise<Page[]> {
  return getAll<Page>(PAGES, [orderBy("order", "asc")]);
}
export async function getPage(id: string): Promise<Page | null> {
  return getById<Page>(PAGES, id);
}
export async function createPage(p: Omit<Page, "id" | "createdAt" | "updatedAt">): Promise<string> {
  // Generate id; we use addDoc via createWithId by minting a UID-style id externally.
  const id = crypto.randomUUID();
  await createWithId(PAGES, id, {
    slug: p.slug,
    title: p.title,
    description: p.description,
    published: p.published,
    order: p.order,
  });
  return id;
}
export async function updatePage(id: string, patch: Partial<Page>): Promise<void> {
  await update(PAGES, id, patch);
}
export async function deletePage(id: string): Promise<void> {
  await remove(PAGES, id);
}

// ---- Content sections ----
export async function getPublishedSections(pageSlug: string): Promise<ContentSection[]> {
  return getAll<ContentSection>(SECTIONS, [
    where("pageSlug", "==", pageSlug),
    where("published", "==", true),
    orderBy("order", "asc"),
  ]);
}
export async function getSections(pageSlug: string): Promise<ContentSection[]> {
  return getAll<ContentSection>(SECTIONS, [where("pageSlug", "==", pageSlug), orderBy("order", "asc")]);
}
export async function createSection(s: Omit<ContentSection, "id" | "createdAt" | "updatedAt">): Promise<string> {
  const id = crypto.randomUUID();
  await createWithId(SECTIONS, id, s);
  return id;
}
export async function updateSection(id: string, patch: Partial<ContentSection>): Promise<void> {
  await update(SECTIONS, id, patch);
}
export async function deleteSection(id: string): Promise<void> {
  await remove(SECTIONS, id);
}
