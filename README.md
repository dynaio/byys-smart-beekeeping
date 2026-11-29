# BYYS — Smart Beekeeping Intelligence

A complete, production-ready React + Vite + TypeScript SPA for smart beekeeping, built entirely on the **Firebase Spark (free) plan**.

The platform combines IoT sensor data, environmental monitoring, and AI-driven analysis for beekeepers, researchers, and organizations — all client-side, secured by Firestore Security Rules.

## Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, shadcn-style UI primitives, Lucide icons, React Router v7, Zustand, TanStack Query, React Hook Form, Zod, Recharts.
- **Backend:** Firebase Authentication, Cloud Firestore (modular SDK, persistent local cache).
- **Hosting:** Firebase Hosting (classic static hosting).
- **i18n:** English, French, Arabic (full RTL).
- **Strictly forbidden by design:** Next.js, Nuxt, SSR, API routes, server actions, Express, Node.js backend, Firebase App Hosting, Cloud Functions, Cloud Run, Firebase Admin SDK, any paid server feature.

## Project layout

```
byys/
├── firebase.json                # Hosting + Firestore config (SPA fallback)
├── firestore.rules              # Strict role-based security rules
├── firestore.indexes.json       # Composite indexes
├── .env.example                  # Public Firebase web config template
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
├── scripts/
│   └── seed-dev.ts               # Development-only seed (emulator only)
└── src/
    ├── app/App.tsx               # Router + providers
    ├── main.tsx
    ├── components/
    │   ├── ui/                   # Button, Card, Input, Dialog, Toast, etc.
    │   ├── layout/               # PublicHeader, AuthLayout, DashboardLayout, etc.
    │   ├── common/               # Logo, ThemeToggle, LanguageSwitcher, ErrorBoundary
    │   └── forms/                # ProfileEditor
    ├── contexts/                 # AuthProvider, ThemeProvider, LocaleProvider
    ├── features/
    ├── hooks/
    ├── lib/
    │   ├── firebase/             # config.ts, auth.ts, firestore.ts, repositories/
    │   ├── utils/                # cn, formatDate, downloadCSV, countries
    │   └── validation/           # Zod schemas
    ├── locales/                  # en, fr, ar
    ├── pages/
    │   ├── public/               # Home, About, Technology, Solutions, Roadmap, FAQ, Contact, Privacy
    │   ├── auth/                 # Sign In, Register, Forgot Password, Verify Email, Pending, Suspended
    │   ├── admin/                # Overview, Beekeepers, CMS, FAQs, Messages, Newsletter, Media, Settings, Audit
    │   └── beekeeper/            # Overview, Apiaries, Hives, Monitoring, Alerts, Reports
    ├── styles/globals.css
    └── types/index.ts            # All Firestore document types
```

## Setup

### 1. Install dependencies

```bash
cd byys
npm install
```

### 2. Configure Firebase

Copy `.env.example` to `.env.local` and fill in your Firebase project values:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=byysdz.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=byysdz
VITE_FIREBASE_STORAGE_BUCKET=byysdz.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_USE_EMULATORS=false
```

The Firebase project ID must be `byysdz`. These values are **public client configuration** — security comes from Authentication and Firestore Security Rules, not from these values being secret.

### 3. Local development

```bash
npm run dev
```

App is served at http://localhost:5173.

### 4. Emulator (optional, for testing)

```bash
npm run emulators
# In another terminal:
VITE_USE_EMULATORS=true npm run dev
```

Optionally seed development data:

```bash
ADMIN_UID=<your-admin-uid> npm run seed:dev
```

### 5. Manual admin bootstrap (REQUIRED — no insecure client-side admin creation)

Because this project uses **no Admin SDK**, you must bootstrap the first administrator manually:

1. **Create the admin auth account.**
   - Open the Firebase Console → Authentication → Users → Add user.
   - Enter the admin email and a strong password.
2. **Copy the Firebase UID** of the newly created user (visible in the Users list).
3. **Create the corresponding Firestore profile manually.**
   - Open Firebase Console → Firestore Database → Start collection → `users`.
   - Document ID = the UID from step 2.
   - Fields:
     ```
     uid:         <the UID>
     email:       admin@byysdz.example
     displayName: BYYS Administrator
     role:        admin              (string)
     status:      active             (string)
     emailVerified: true             (boolean)
     phone:       ""                 (string)
     organization: "BYYS"            (string)
     country:     "DZ"               (string)
     preferredLanguage: "en"         (string)
     createdAt:   <timestamp>
     updatedAt:   <timestamp>
     ```
4. The application now recognizes this account as an administrator.
5. Sign in at `/auth/sign-in` — you'll be routed to `/admin`.

**Never** provide a default admin password or hardcoded admin account. **Never** allow public users to create an admin profile. The Firestore Security Rules enforce that only existing admins can change roles, and a user can never change their own role or status.

## Deployment

### Build

```bash
npm run build
```

Output goes to `dist/`. Vite produces a static SPA bundle.

### Deploy to Firebase Hosting

```bash
firebase deploy --only hosting
```

`firebase.json` includes the SPA fallback:

```json
{
  "hosting": {
    "public": "dist",
    "rewrites": [{ "source": "**", "destination": "/index.html" }]
  }
}
```

### Deploy Firestore rules and indexes (separately)

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

Do **not** deploy Cloud Functions. Do **not** deploy App Hosting. Do **not** upgrade Firebase to Blaze.

## Security model

### Authentication

- Email + password via Firebase Authentication.
- Email verification on registration.
- Password reset via Firebase's password reset email.
- Persistent sessions restored on reload.
- Protected routes + role-based access control.

### Roles

Two roles: `admin`, `beekeeper`. New public registrations always create `role = "beekeeper"`, `status = "pending"`. Administrators approve accounts before beekeepers can access protected features.

### Firestore Security Rules

The rules in `firestore.rules` enforce:

- **Public reads** only for published pages, content sections, FAQs, site settings, and media metadata.
- **Public creates** (validated) for contact messages and newsletter subscriptions.
- **Beekeeper self** read/update only — protected fields (`role`, `status`, `uid`, `email`, `emailVerified`) are never writable by the user.
- **Owner-scoped access** for apiaries, hives, sensor readings, alerts — every document includes `ownerId`, verified against `request.auth.uid`.
- **Admin-only** management of users, content, FAQs, contact messages, newsletter, settings, media, and audit logs.
- **Audit logs are append-only** — admins may create and read, never update or delete.
- No `allow read, write: if true;` anywhere. No unrestricted authenticated access.
- Cross-user access is denied at the rules level: a beekeeper cannot read another beekeeper's documents even by guessing IDs.

### Account suspension note

Disabling an account in Firestore sets `status = "suspended"`. Firebase Authentication credentials are **not** deleted (no Admin SDK available on Spark). Access is enforced through:

1. Firestore Security Rules (a suspended user's reads/writes to protected data are denied).
2. Client-side route guards (suspended users are redirected to `/auth/suspended`).

If a suspended user's credentials still let them authenticate, they cannot read or write any protected Firestore data. The dashboard itself is gated by `status === "active"` on the route guard and on every repository call.

## Internationalization

- English (default), French, Arabic.
- Language selection persists across sessions (`localStorage` key `byys-lang`).
- Arabic switches the document to `dir="rtl"` automatically.
- Navigation, forms, buttons, dashboard, and error messages are translated.

## Testing checklist (manual)

The following should be exercised against the Firebase Emulator Suite before production:

1. `npm run typecheck` passes.
2. `npm run build` succeeds and produces `dist/`.
3. Firebase Authentication: register, login, logout, password reset, email verification.
4. New registrations create Firestore profile with `role=beekeeper`, `status=pending`.
5. Pending accounts are redirected to `/auth/pending` and cannot access `/beekeeper`.
6. Admin can approve → user can access `/beekeeper`.
7. Admin can suspend → user is redirected to `/auth/suspended`.
8. A beekeeper cannot read another beekeeper's apiaries (cross-user access denied by rules).
9. A beekeeper cannot change their own `role` or `status` (rules deny).
10. Public contact form submits successfully.
11. Newsletter subscribe works.
12. CMS edits a page and it appears on the public site.
13. FAQ management creates/edits/publishes/deletes.
14. Audit log records every admin action; entries cannot be edited.
15. Arabic layout flips to RTL correctly.
16. Refreshing a nested route works (SPA fallback).
17. `firebase deploy --only hosting` succeeds.
18. `firebase deploy --only firestore:rules,firestore:indexes` succeeds.

## What is NOT claimed

In line with the project brief's honesty requirements:

- **IoT hardware is not deployed.** The sensor readings schema, repository layer, monitoring dashboard, alerts, and reports are all real and ready to accept data — but no physical devices are connected by default.
- **Automatic real-time AI detection is not operational.** Today, alerts are recorded manually or via simple thresholds. Predictive intelligence is on the roadmap.
- **Firebase Storage is not assumed.** The Media Library references images by URL only, supporting external CDNs or bundled static assets. The app does not silently depend on Storage being available on Spark.
- **No demo credentials, no fake auth, no hardcoded admin.** Every account must be created through Firebase Authentication.

## License

Proprietary. © BYYS.
