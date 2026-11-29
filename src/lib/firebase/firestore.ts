// Generic Firestore helpers used across repositories.
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  onSnapshot,
  type QueryConstraint,
  type DocumentData,
  type WithFieldValue,
  type PartialWithFieldValue,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "./config";

export function col(name: string) {
  return collection(db, name);
}

export function docRef(name: string, id: string) {
  return doc(db, name, id);
}

export async function getById<T>(name: string, id: string): Promise<T | null> {
  const snap = await getDoc(docRef(name, id));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as T) : null;
}

export async function getAll<T>(
  name: string,
  constraints: QueryConstraint[] = [],
): Promise<T[]> {
  const q = constraints.length ? query(col(name), ...constraints) : query(col(name));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
}

export async function createWithId<T extends DocumentData>(
  name: string,
  id: string,
  data: WithFieldValue<T>,
): Promise<void> {
  await setDoc(docRef(name, id), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
}

export async function update<T extends DocumentData>(
  name: string,
  id: string,
  data: PartialWithFieldValue<T>,
): Promise<void> {
  await updateDoc(docRef(name, id), { ...data, updatedAt: serverTimestamp() });
}

export async function remove(name: string, id: string): Promise<void> {
  await deleteDoc(docRef(name, id));
}

export { where, orderBy, limit, startAfter, serverTimestamp, onSnapshot };

export function snapshotToData<T>(snap: QueryDocumentSnapshot): T {
  return { id: snap.id, ...snap.data() } as T;
}

/**
 * Paginated query helper for large collections.
 * Returns one page of items plus the last snapshot for the next page.
 */
export async function getPage<T>(
  name: string,
  constraints: QueryConstraint[],
  pageSize: number,
  cursor?: QueryDocumentSnapshot,
): Promise<{ items: T[]; last?: QueryDocumentSnapshot }> {
  const constraintsWithPage = [...constraints, limit(pageSize)];
  if (cursor) constraintsWithPage.push(startAfter(cursor));
  const q = query(col(name), ...constraintsWithPage);
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
  const last = snap.docs[snap.docs.length - 1];
  return { items, last };
}
