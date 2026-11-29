// Apiary repository — owned by beekeeper.
//
// Defensive implementation that mirrors the hives repository: handles
// missing `createdAt` on older records and falls back to a client-side
// sort if the composite index is not deployed.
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
import type { Apiary } from "../../../types";

const COLLECTION = "apiaries";

function snapshotToApiary(snap: { id: string; data: () => unknown }): Apiary {
  const data = snap.data() as Record<string, unknown>;
  return { id: snap.id, ...(data as Omit<Apiary, "id">) } as Apiary;
}

function compareApiaries(a: Apiary, b: Apiary): number {
  const aT = a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : 0;
  const bT = b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : 0;
  if (aT !== bT) return bT - aT;
  return (a.name ?? "").localeCompare(b.name ?? "");
}

/**
 * Real-time subscription to the beekeeper's apiaries.
 */
export function subscribeToMyApiaries(
  ownerId: string,
  onData: (apiaries: Apiary[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const baseQuery = query(collection(db, COLLECTION), where("ownerId", "==", ownerId));
  const indexedQuery = query(
    collection(db, COLLECTION),
    where("ownerId", "==", ownerId),
    orderBy("createdAt", "desc"),
  );

  let unsubFallback: Unsubscribe | null = null;
  const startFallback = () => {
    if (unsubFallback) return;
    unsubFallback = onSnapshot(
      baseQuery,
      (snap) => {
        const items = snap.docs
          .map((d) => snapshotToApiary(d))
          .sort(compareApiaries);
        onData(items);
      },
      (err) => {
        if (onError) onError(err as Error);
      },
    );
  };

  const unsubIndexed = onSnapshot(
    indexedQuery,
    (snap) => {
      onData(snap.docs.map((d) => snapshotToApiary(d)));
    },
    () => {
      console.warn("[BYYS] Indexed apiaries query failed, falling back.");
      startFallback();
    },
  );

  return () => {
    unsubIndexed();
    if (unsubFallback) unsubFallback();
  };
}

export async function listMyApiaries(ownerId: string): Promise<Apiary[]> {
  try {
    const snap = await getDocs(
      query(
        collection(db, COLLECTION),
        where("ownerId", "==", ownerId),
        orderBy("createdAt", "desc"),
      ),
    );
    return snap.docs.map((d) => snapshotToApiary(d));
  } catch {
    const snap = await getDocs(
      query(collection(db, COLLECTION), where("ownerId", "==", ownerId)),
    );
    return snap.docs.map((d) => snapshotToApiary(d)).sort(compareApiaries);
  }
}

export async function getApiary(id: string): Promise<Apiary | null> {
  const snap = await getDoc(doc(db, COLLECTION, id));
  if (!snap.exists()) return null;
  return snapshotToApiary(snap);
}

export async function createApiary(
  ownerId: string,
  data: Omit<Apiary, "id" | "ownerId" | "createdAt" | "updatedAt">,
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

export async function updateApiary(id: string, patch: Partial<Apiary>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), { ...patch, updatedAt: serverTimestamp() });
}

export async function deleteApiary(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
