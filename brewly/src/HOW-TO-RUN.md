# Brewly — How to run on any device

## A) One-time setup (you, the owner — do this once on your computer)

1. **Install Node.js / Bun.** Go to https://bun.sh and install Bun (one click).
2. **Make a Firebase project (free).**
   - Go to https://console.firebase.google.com → "Add project".
   - In your project: Build → Authentication → Get started → enable
     **Email/Password** and **Google**.
   - Build → Firestore Database → Create database → start in *production* mode.
   - Project settings (gear icon) → "Your apps" → Web `</>` → register an app
     and copy the config values shown.
3. **Add Firestore rules** so login and shared cafe data can work.
   - Firebase Console → Firestore Database → Rules → paste this → Publish:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       function signedIn() { return request.auth != null; }
       match /users/{id} { allow read, write, delete: if signedIn(); }
       match /invites/{email} { allow read, write, delete: if signedIn(); }
       match /menu/{id} { allow read, write, delete: if signedIn(); }
       match /inventory/{id} { allow read, write, delete: if signedIn(); }
       match /orders/{id} { allow read, write, delete: if signedIn(); }
       match /settings/{id} { allow read, write: if signedIn(); }
     }
   }
   ```
4. **Configure the app.**
   - Copy `.env.example` to `.env`.
   - Paste each Firebase value into the matching `VITE_FIREBASE_*` line.
   - Set `VITE_BUSINESS_EMAIL` to your Gmail (where customers send license requests).
   - Set `VITE_LICENSE_SECRET` to a long random string (e.g. mash the keyboard).
     **Write this secret down. You'll type it into the code generator later.**
5. **Install + build.**
   ```
   bun install
   bun run build
   ```

## B) Generate license codes (you, the owner)

1. Open `code-generator.html` by double-clicking it. Works offline.
2. Type your `VITE_LICENSE_SECRET` (the same value from `.env`).
3. Choose **1 month** or **1 year**.
4. Click **Generate license code** → copy → email to the customer.

That's it. The code carries its own expiry and is signed with your secret —
the app verifies it offline. No Firebase needed for codes.

> If you ever want to invalidate every code you've issued, just change
> `VITE_LICENSE_SECRET` in `.env` and rebuild the app.

## C) Run the app on a device (you or any customer)

1. On the device, install Bun (https://bun.sh) and copy this whole project
   folder to the device (USB, zip, etc).
2. Open a terminal in that folder and run:
   ```
   bun install
   bun run build
   bun run preview
   ```
3. The terminal prints a URL like `http://localhost:4173`. Open it in
   Chrome/Edge/Safari.
4. **Install as an app** (PWA): in Chrome/Edge click the install icon in the
   address bar; on iPhone Safari → Share → "Add to Home Screen".
5. To start the server again later, just run `bun run preview` in the folder.

## D) Customer flow

1. On the login screen they click **"Request a license"** → fills the form →
   their email app opens with a pre-filled message to your `VITE_BUSINESS_EMAIL`.
2. They pay you (UPI / bank / whatever you set up).
3. You generate a code (section B) and email it back.
4. They click **Create admin account**, enter email + password + the code,
   and they're in until that code expires. Sign-in stays remembered until they sign out.

## E) Google signup with license

1. Customer first clicks **Request a license** and emails you from the login screen.
2. You generate either a **1 month** or **1 year** code in `code-generator.html`.
3. Customer clicks **Create admin account**, pastes the code, then can use
   **Continue with Google**. The code is checked before the admin account is unlocked.

## Notes

- "Stay signed in" is automatic — Firebase persists the session forever.
- Staff accounts: the admin invites staff from the in-app **Staff** page
  (no license code needed for staff — only the admin needs one).
