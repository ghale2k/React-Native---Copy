# Brewly — Cafe & Restaurant Manager (Firebase edition)

Shared cloud POS for cafes & restaurants. Real-time menu, orders, inventory and staff across all devices, with offline support.

## 1. Create a Firebase project (one-time, ~5 min)

1. Go to https://console.firebase.google.com → **Add project**
2. **Authentication** → Get started → enable **Email/Password** AND **Google** sign-in
3. **Firestore Database** → Create database → Start in production mode → pick a region
4. **Project settings** (gear icon) → scroll to "Your apps" → click the web `</>` icon → register an app → copy the `firebaseConfig` values

## 2. Configure the app

```bash
cp .env.example .env
# paste your Firebase config values into .env
```

## 3. Run

```bash
bun install
bun dev
```

Open http://localhost:8080.

The first account you create (Google or email/password) becomes the **admin**. From the Staff page the admin can invite staff by email — the app generates a temp password to share with them.

## 4. Firestore security rules (recommended)

In Firebase Console → Firestore → Rules, paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function signedIn() { return request.auth != null; }
    function isAdmin() {
      return signedIn()
        && exists(/databases/$(db)/documents/users/$(request.auth.uid))
        && get(/databases/$(db)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    function usersEmpty() {
      // Bootstrap: allow the very first signed-in user to create their own admin profile
      return signedIn();
    }

    // Staff invites — admin pre-creates these by email; consumed on first sign-in
    match /invites/{email} {
      allow read, write: if isAdmin() || request.auth.token.email == email;
      allow delete: if signedIn();
    }

    // User profiles
    match /users/{uid} {
      allow read: if signedIn();
      allow create: if request.auth.uid == uid || isAdmin() || usersEmpty();
      allow update: if isAdmin() || request.auth.uid == uid;
      allow delete: if isAdmin();
    }

    // 1-year activation passes / licence codes
    // Owner manually creates docs at /licenses/{CODE} with { used: false }.
    // Anyone signed in must be able to claim an unused code (transaction).
    match /licenses/{code} {
      allow read:   if signedIn();
      allow create, update: if signedIn();   // claim transaction sets used=true + activatedBy=uid
      allow delete: if isAdmin();
    }

    // App data (menu, inventory, orders, settings…) — any signed-in staff
    match /{collection}/{doc} {
      allow read, write: if signedIn();
    }
  }
}
```

> **Important:** after pasting these rules, click **Publish** in the Firebase console. Without this, you'll see "Missing or insufficient permissions" when creating staff.

## 5. (Optional) Auto-email temp passwords to staff

The web app shows the temp password to the admin to share manually. To auto-email it, deploy a Cloud Function:

1. Upgrade Firebase to **Blaze plan** (pay-as-you-go, free tier covers small usage)
2. Install the **Trigger Email** extension (Firebase Console → Extensions → search "Trigger Email"), connect SendGrid or your SMTP
3. Update `createStaff` in `src/lib/auth.tsx` to also write to the `mail/` collection the extension watches

## 6. Build for production

```bash
bun run build
```

## Features

- Google + Email/Password auth (Firebase Auth) — credentials remembered indefinitely on each device
- **Paid 1-year activation passes** — admin signups must enter a code you sell them
- Roles: admin / manager / cashier / waiter (route-gated nav)
- Real-time shared: menu, inventory, orders (Firestore + offline cache)
- POS, dashboard, low-stock alerts
- Reports + Excel export (.xlsx)
- `.brewly` backup / restore for portability
- **Installable PWA** — works as a real app on Windows/Mac/Linux/Android/iOS

## Selling activation codes (paid passes)

This is a paid app. Each new admin account must enter a valid activation code; the code is then bound to that account for the duration you chose. Staff invited by the admin do NOT need a code.

### Generate a code (after a customer pays you)

1. Sign in as the admin and open **Pass codes** in the sidebar.
2. Pick a duration (1 week, 1 month, 1 year, custom days…), optionally add a note (e.g. customer name / order #), and click **Generate code**.
3. The code is created in Firestore automatically and copied to your clipboard. Send it to the buyer.
4. When they sign up, the app atomically marks the code used, binds it to their UID, and sets `expiresAt` based on the duration you picked.

### Renewing

When a pass expires the user sees an "Activation required" screen and can enter a fresh code without losing data — just generate another one from the **Pass codes** page.

### Hooking up online payments later

When you wire up Stripe / Razorpay / etc., have the success webhook call the same `createLicense()` flow (or just open the Pass codes page after each sale). The buyer-side experience is unchanged.


## Installing as a real app (PWA)

After you publish (or run `bun run build && bun run preview`), open the URL in:

- **Chrome / Edge (PC + Android):** click the **install** icon in the address bar (or ⋮ → "Install Brewly").
- **Safari (iPhone / iPad):** Share → **Add to Home Screen**.
- **Safari (Mac):** File → **Add to Dock**.

The installed app gets its own icon, runs in its own window, and works offline against the local Firestore cache. Sign-in is remembered until the user explicitly signs out.

