// Auth operations — thin wrappers around Firebase Auth client SDK.
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  onAuthStateChanged,
  updateProfile,
  reload as reloadUser,
  type User,
} from "firebase/auth";
import { auth } from "./config";
import { createUserProfile } from "./repositories/users";

export interface RegisterInput {
  displayName: string;
  email: string;
  password: string;
  phone?: string;
  organization?: string;
  country?: string;
  preferredLanguage?: "en" | "fr" | "ar";
}

/**
 * Register a new beekeeper account.
 * 1. Create Auth account.
 * 2. Update displayName on the auth user.
 * 3. Send verification email.
 * 4. Create Firestore profile: role=beekeeper, status=pending.
 * Never assigns role=admin. Never accepts a role from the client.
 */
export async function registerBeekeeper(input: RegisterInput): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, input.email, input.password);
  const user = cred.user;

  // Set displayName on the Auth user.
  await updateProfile(user, { displayName: input.displayName });

  // Send verification email.
  try {
    await sendEmailVerification(user);
  } catch (err) {
    console.warn("[BYYS] sendEmailVerification failed:", err);
  }

  // Create the Firestore user profile. Security Rules enforce role=beekeeper, status=pending.
  await createUserProfile({
    uid: user.uid,
    email: user.email ?? input.email,
    displayName: input.displayName,
    role: "beekeeper",
    status: "pending",
    emailVerified: false,
    phone: input.phone ?? "",
    organization: input.organization ?? "",
    country: input.country ?? "",
    preferredLanguage: input.preferredLanguage ?? "en",
  });

  return user;
}

export async function signIn(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signOut() {
  return firebaseSignOut(auth);
}

export async function resetPassword(email: string) {
  return sendPasswordResetEmail(auth, email);
}

export async function resendVerificationEmail() {
  const user = auth.currentUser;
  if (!user) throw new Error("No authenticated user.");
  if (user.emailVerified) return;
  return sendEmailVerification(user);
}

export async function reloadCurrentUser() {
  if (auth.currentUser) {
    await reloadUser(auth.currentUser);
  }
}

export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export function getCurrentUser(): User | null {
  return auth.currentUser;
}

export { auth };
