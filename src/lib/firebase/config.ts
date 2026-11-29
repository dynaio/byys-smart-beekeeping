// Firebase initialization — modular SDK, Spark-plan compatible.
// Reads public web config from Vite env. Never imports Admin SDK.

import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import {
  initializeFirestore,
  getFirestore,
  type Firestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

const requiredKeys: Array<keyof typeof firebaseConfig> = [
  "apiKey",
  "authDomain",
  "projectId",
  "appId",
];

const missing = requiredKeys.filter((k) => !firebaseConfig[k]);

if (missing.length > 0) {
  // Surface a clear setup error instead of silently degrading.
  throw new Error(
    `[BYYS] Missing Firebase configuration: ${missing.join(", ")}. ` +
      `Copy .env.example to .env.local and fill in your Firebase project values. ` +
      `See README.md for setup instructions.`,
  );
}

export const USE_EMULATORS =
  (import.meta.env.VITE_USE_EMULATORS ?? "false") === "true";

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

try {
  app = initializeApp(firebaseConfig, "byys");

  // Use persistentLocalCache for offline support (works on Spark plan).
  try {
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch {
    // If persistent cache fails (e.g. SSR or already initialised), fall back.
    db = getFirestore(app);
  }

  auth = getAuth(app);

  if (USE_EMULATORS) {
    // Point at local emulator. Must happen before any auth call.
    connectEmulators();
  }
} catch (err) {
  console.error("[BYYS] Firebase initialization failed:", err);
  throw err;
}

function connectEmulators() {
  import("firebase/auth").then(({ connectAuthEmulator }) => {
    if (!(auth as { _config?: { emulator?: unknown } })._config?.emulator) {
      connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
    }
  });
  import("firebase/firestore").then(({ connectFirestoreEmulator }) => {
    try {
      connectFirestoreEmulator(db, "localhost", 8080);
    } catch {
      /* already connected */
    }
  });
}

export { app, auth, db };
export default app;
