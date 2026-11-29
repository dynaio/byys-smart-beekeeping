// Hive repository
//
// Defensive implementation: handles older documents that may not have a
// `createdAt` field, and falls back to a non-indexed query if the
// composite index is missing. Falls back to client-side sorting.
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "../config";
import type { Hive } from "../../../types";

const COLLECTION = "hives";

function snapshotToHive(snap: { id: string; data: () => unknown }): Hive {
  const data = snap.data() as Record<string, unknown>;
  return { id: snap.id, ...(data as Omit<Hive, "id">) } as Hive;
}

function compareHives(a: Hive, b: Hive): number {
  // Sort by createdAt DESC. Older records without createdAt sink to the
  // bottom but are still visible (sorted by name as a tiebreaker).
  const aT = a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : 0;
  const bT = b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : 0;
  if (aT !== bT) return bT - aT;
  return (a.name ?? "").localeCompare(b.name ?? "");
}

/**
 * Subscribe to the authenticated beekeeper's hives in real time.
 *
 * Returns an unsubscribe function. The callback fires immediately with
 * the current set, and again whenever the collection changes — so new
 * hives appear without a manual refresh.
 *
 * Internally tries the indexed query first (`ownerId == uid` + `orderBy
 * createdAt desc`). If that fails (missing composite index or a
 // document in the collection lacks `createdAt`), it transparently
 * falls back to a simpler `ownerId == uid` query and sorts client-side.
 */
export function subscribeToMyHives(
  ownerId: string,
  onData: (hives: Hive[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const baseQuery = query(collection(db, COLLECTION), where("ownerId", "==", ownerId));
  const indexedQuery = query(
    collection(db, COLLECTION),
    where("ownerId", "==", ownerId),
    orderBy("createdAt", "desc"),
  );

  let usingFallback = false;
  let cachedItems: Hive[] | null = null;

  // Try the indexed query first.
  const tryIndexed = () =>
    onSnapshot(
      indexedQuery,
      (snap) => {
        const items = snap.docs.map((d) => snapshotToHive(d));
        cachedItems = items;
        onData(items);
      },
      (err) => {
        // Common causes: failed-precondition (missing index) or
        // some documents lacking the `createdAt` field. Either way,
        // fall back to the non-indexed query.
        console.warn("[BYYS] Indexed hives query failed, falling back:", err.message);
        usingFallback = true;
        startFallback();
      },
    );

  let unsubFallback: Unsubscribe | null = null;
  const startFallback = () => {
    if (unsubFallback) return;
    unsubFallback = onSnapshot(
      baseQuery,
      (snap) => {
        const items = snap.docs
          .map((d) => snapshotToHive(d))
          .sort(compareHives);
        cachedItems = items;
        onData(items);
      },
      (err) => {
        if (onError) onError(err as Error);
      },
    );
  };

  const unsubIndexed = tryIndexed();

  // Clean up both subscriptions.
  return () => {
    unsubIndexed();
    if (unsubFallback) unsubFallback();
    void usingFallback;
    void cachedItems;
  };
}

/**
 * One-shot fetch of the beekeeper's hives. Falls back to a non-indexed
 * query when the composite index is unavailable, then sorts client-side.
 */
export async function listMyHives(ownerId: string): Promise<Hive[]> {
  try {
    const snap = await getDocs(
      query(
        collection(db, COLLECTION),
        where("ownerId", "==", ownerId),
        orderBy("createdAt", "desc"),
      ),
    );
    return snap.docs.map((d) => snapshotToHive(d));
  } catch (err) {
    console.warn("[BYYS] listMyHives indexed query failed, falling back:", err);
    const snap = await getDocs(
      query(collection(db, COLLECTION), where("ownerId", "==", ownerId)),
    );
    return snap.docs.map((d) => snapshotToHive(d)).sort(compareHives);
  }
}

export async function listHivesByApiary(ownerId: string, apiaryId: string): Promise<Hive[]> {
  try {
    const snap = await getDocs(
      query(
        collection(db, COLLECTION),
        where("ownerId", "==", ownerId),
        where("apiaryId", "==", apiaryId),
        orderBy("createdAt", "desc"),
      ),
    );
    return snap.docs.map((d) => snapshotToHive(d));
  } catch {
    const snap = await getDocs(
      query(
        collection(db, COLLECTION),
        where("ownerId", "==", ownerId),
        where("apiaryId", "==", apiaryId),
      ),
    );
    return snap.docs.map((d) => snapshotToHive(d)).sort(compareHives);
  }
}

export async function getHive(id: string): Promise<Hive | null> {
  const snap = await getDoc(doc(db, COLLECTION, id));
  if (!snap.exists()) return null;
  return snapshotToHive(snap);
}

export async function createHive(
  ownerId: string,
  data: Omit<Hive, "id" | "ownerId" | "createdAt" | "updatedAt">,
): Promise<string> {
  const id = crypto.randomUUID();
  await setDoc(
    doc(db, COLLECTION, id),
    {
      ...data,
      ownerId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
  return id;
}

export async function updateHive(id: string, patch: Partial<Hive>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), { ...patch, updatedAt: serverTimestamp() });
}

export async function deleteHive(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
