/**
 * Development-only seed script. RUN AGAINST THE EMULATOR ONLY.
 *
 * Usage:
 *   firebase emulators:start --only auth,firestore
 *   (in another terminal)
 *   VITE_USE_EMULATORS=true npm run seed:dev
 *
 * This creates test FAQs, pages, and site settings so you can exercise
 * the UI without manually populating everything.
 *
 * For admin testing: create the admin user in the Firebase Console
 * (or in the emulator UI at http://localhost:4000/auth), copy the
 * UID, then run this script with ADMIN_UID=<uid> npm run seed:dev
 * to create the admin profile.
 */

import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, serverTimestamp, collection, addDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY ?? "demo-api-key",
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN ?? "byysdz.firebaseapp.com",
  projectId: process.env.VITE_FIREBASE_PROJECT_ID ?? "byysdz",
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET ?? "byysdz.appspot.com",
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "0",
  appId: process.env.VITE_FIREBASE_APP_ID ?? "demo-app-id",
};

const app = initializeApp(firebaseConfig, "seed");
const db = getFirestore(app);

async function seedAdminProfile() {
  const adminUid = process.env.ADMIN_UID;
  if (!adminUid) {
    console.log("ADMIN_UID not set - skipping admin profile. Create it manually in the console.");
    return;
  }
  await setDoc(doc(db, "users", adminUid), {
    uid: adminUid,
    email: "admin@byysdz.example",
    displayName: "BYYS Administrator",
    role: "admin",
    status: "active",
    emailVerified: true,
    phone: "",
    organization: "BYYS",
    country: "DZ",
    preferredLanguage: "en",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  console.log(`Admin profile created for UID ${adminUid}`);
}

async function seedFaqs() {
  const faqs = [
    { question: "Is BYYS free to use?", answer: "BYYS runs on the Firebase Spark (free) plan. There are no paid server features.", category: "General", order: 0, published: true },
    { question: "Do I need to buy specific hardware?", answer: "No. BYYS is hardware-agnostic. The schema accepts readings from any device able to write to your sensorReadings collection.", category: "Hardware", order: 1, published: true },
    { question: "How long does account approval take?", answer: "An administrator reviews new registrations. You will receive dashboard access once your account is approved.", category: "Account", order: 2, published: true },
    { question: "Can I change my role?", answer: "No. Roles are assigned by administrators and protected by Firestore Security Rules.", category: "Account", order: 3, published: true },
    { question: "Does BYYS support Arabic?", answer: "Yes. BYYS supports English, French, and Arabic with full RTL layout.", category: "Languages", order: 4, published: true },
  ];
  for (const f of faqs) {
    await addDoc(collection(db, "faqs"), { ...f, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }
  console.log(`Seeded ${faqs.length} FAQs`);
}

async function seedPages() {
  const pages = [
    { slug: "about", title: "About BYYS", description: "About the BYYS platform", published: true, order: 0 },
    { slug: "technology", title: "Technology", description: "How BYYS works", published: true, order: 1 },
    { slug: "solutions", title: "Solutions", description: "BYYS solutions for different audiences", published: true, order: 2 },
    { slug: "roadmap", title: "Roadmap", description: "Project development phases", published: true, order: 3 },
  ];
  for (const p of pages) {
    await addDoc(collection(db, "pages"), { ...p, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }
  console.log(`Seeded ${pages.length} pages`);
}

async function seedSettings() {
  await setDoc(doc(db, "siteSettings", "main"), {
    siteName: "BYYS - Smart Beekeeping Intelligence",
    logoUrl: "/icons/website-logo.png",
    contactEmail: "contact@byysdz.example",
    socialLinks: { twitter: "https://twitter.com", linkedin: "https://linkedin.com", github: "https://github.com" },
    defaultLanguage: "en",
    seoTitle: "BYYS - Smart Beekeeping Intelligence",
    seoDescription: "AI-powered IoT monitoring for modern apiaries.",
    footerText: "BYYS - Smart Beekeeping Intelligence",
    updatedAt: serverTimestamp(),
  }, { merge: true });
  console.log("Site settings seeded");
}

async function main() {
  console.log("Seeding development data against Firestore...");
  await seedAdminProfile();
  await seedFaqs();
  await seedPages();
  await seedSettings();
  console.log("\nDone. If you want a beekeeper account:");
  console.log("  1. Open http://localhost:5173/auth/register");
  console.log("  2. Register a new account.");
  console.log("  3. Sign in as the admin (using ADMIN_UID) at /auth/sign-in.");
  console.log("  4. Approve the new beekeeper via /admin/beekeepers.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
