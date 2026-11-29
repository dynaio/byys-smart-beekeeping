// FAQ repository
import { getAll, update, createWithId, remove, where, orderBy } from "../firestore";
import type { FAQ } from "../../../types";

const COLLECTION = "faqs";

export async function getPublishedFaqs(): Promise<FAQ[]> {
  return getAll<FAQ>(COLLECTION, [where("published", "==", true), orderBy("order", "asc")]);
}
export async function getAllFaqs(): Promise<FAQ[]> {
  return getAll<FAQ>(COLLECTION, [orderBy("order", "asc")]);
}
export async function createFaq(f: Omit<FAQ, "id" | "createdAt" | "updatedAt">): Promise<string> {
  const id = crypto.randomUUID();
  await createWithId(COLLECTION, id, f);
  return id;
}
export async function updateFaq(id: string, patch: Partial<FAQ>): Promise<void> {
  await update(COLLECTION, id, patch);
}
export async function deleteFaq(id: string): Promise<void> {
  await remove(COLLECTION, id);
}
