// User profile repository — Firestore-backed. No localStorage, no mocks.
import {
  getById,
  update,
  createWithId,
  getAll,
  where,
  orderBy,
  serverTimestamp,
  type snapshotToData,
} from "../firestore";
import type { UserProfile, UserRole, UserStatus } from "../../../types";

const COLLECTION = "users";

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  return getById<UserProfile>(COLLECTION, uid);
}

/**
 * Create the user profile. Security Rules enforce:
 *  - role must == "beekeeper"
 *  - status must == "pending"
 *  - uid must == request.auth.uid
 */
export async function createUserProfile(
  profile: Omit<UserProfile, "createdAt" | "updatedAt">,
): Promise<void> {
  await createWithId(COLLECTION, profile.uid, {
    uid: profile.uid,
    email: profile.email,
    displayName: profile.displayName,
    role: profile.role,
    status: profile.status,
    emailVerified: profile.emailVerified,
    phone: profile.phone ?? "",
    organization: profile.organization ?? "",
    country: profile.country ?? "",
    preferredLanguage: profile.preferredLanguage ?? "en",
  });
}

/**
 * Self-update profile. Security Rules forbid changing role, status, uid, email, emailVerified.
 */
export async function updateMyProfile(
  uid: string,
  patch: Partial<Pick<UserProfile, "displayName" | "phone" | "organization" | "country" | "preferredLanguage">>,
): Promise<void> {
  await update(COLLECTION, uid, patch);
}

/**
 * Admin-only: update a user (status, role).
 */
export async function adminUpdateUser(
  uid: string,
  patch: Partial<Pick<UserProfile, "status" | "role" | "displayName" | "phone" | "organization" | "country" | "preferredLanguage" | "emailVerified">>,
): Promise<void> {
  await update(COLLECTION, uid, patch);
}

export async function listUsers(opts?: {
  status?: UserStatus;
  role?: UserRole;
  country?: string;
}): Promise<UserProfile[]> {
  const constraints = [];
  if (opts?.status) constraints.push(where("status", "==", opts.status));
  if (opts?.role) constraints.push(where("role", "==", opts.role));
  if (opts?.country) constraints.push(where("country", "==", opts.country));
  constraints.push(orderBy("createdAt", "desc"));
  return getAll<UserProfile>(COLLECTION, constraints);
}

export async function countByStatus(): Promise<Record<UserStatus, number>> {
  const all = await getAll<UserProfile>(COLLECTION, []);
  return all.reduce(
    (acc, u) => {
      acc[u.status] = (acc[u.status] ?? 0) + 1;
      return acc;
    },
    { pending: 0, active: 0, suspended: 0, rejected: 0 } as Record<UserStatus, number>,
  );
}

export { serverTimestamp };
