# Brewly — PWA + Paid Pass Edition

This bundle adds three things to your existing Brewly app:

1. A **License/Pass system** — every new admin account needs a one-year code.
2. A **Licenses admin page** — you log in as admin and click "Generate code" after
   a customer pays you. You then send them the code.
3. **PWA support** — the app installs onto a phone/laptop home screen and runs
   like a native app, served by your machine's local browser. No app stores.

The original code, login flow, and Firebase database are untouched.

---

## What's in this zip

```
src/                  ← REPLACE your existing src/ with this folder
public/               ← COPY everything into your project's public/ folder
  manifest.webmanifest
  sw.js
  icon.svg
  icon-192.png
  icon-512.png
firebase-rules/
  firestore.rules     ← Paste into Firebase Console → Firestore → Rules
INSTRUCTIONS.md       ← this file
```

> ⚠️ Do NOT delete `package.json`, `vite.config.ts`, `.env`, or anything else
> in your project root. Only `src/` is replaced and `public/` is added to.

---

# Step-by-step (instructions for a baby)

## Step 1 — Put the new files in place

1. Open the folder where your Brewly project lives.
2. Delete the old `src` folder.
3. Drag the new `src` folder from this zip into the project.
4. Open the new `public` folder from this zip and copy every file inside into
   your project's `public` folder (create it if it doesn't exist).

## Step 2 — Update the Firestore security rules

1. Go to https://console.firebase.google.com → your project.
2. Click **Build → Firestore Database → Rules**.
3. Open `firebase-rules/firestore.rules` from this zip, copy everything inside,
   paste it over what's there, and click **Publish**.

(These rules let new users *validate* a code before signing up, allow only
admins to create codes, and allow a code to be "redeemed" exactly once.)

## Step 3 — Run it on your computer

Open a terminal in the project folder and run:

```bash
bun install      # only the first time
bun dev
```

You'll see something like `Local: http://localhost:3000`. Open that in Chrome.

## Step 4 — Create the very first admin (this is YOU, the owner)

The very first admin needs a code too. Make one by hand in Firebase:

1. Firebase Console → **Firestore Database → Data → Start collection**.
2. Collection ID: `licenses`.
3. Document ID: type any code you want, e.g. `OWNER-0001-0001-0001`.
4. Add these fields exactly:
   - `code` (string) = `OWNER-0001-0001-0001`
   - `createdAt` (string) = today's date, e.g. `2026-05-11T00:00:00.000Z`
   - `createdBy` (string) = `manual`
   - `redeemed` (boolean) = `false`
   - `durationDays` (number) = `3650` ← gives you ~10 years for the owner account
   - `note` (string) = `Owner self-account`
5. Click **Save**.

Now back in the app:
- Click **Create admin account**.
- Fill in your email, password, full name.
- Paste the code `OWNER-0001-0001-0001`.
- Click **Create account**.

You're in. From now on, you generate every other code from inside the app.

## Step 5 — Selling passes (the money part, set up whenever you want)

You said: *"the creator should be able to generate the code after payment is
done in my online payment account, which I can set up whenever I want."*
That's exactly how this works. **No payment integration is wired in.** You
collect the money however you like:

- Stripe Payment Link
- PayPal "buy now" button
- UPI / bank transfer
- Cash in person
- Anything else

Then:

1. Sign in to Brewly as the owner.
2. Click **Licenses** in the sidebar.
3. Set "Duration (days)" — leave it at `365` for a one-year pass.
4. Type a "Note" so you remember who paid (e.g. `Asha Cafe — UPI #4421`).
5. Click **Generate code**. The code is auto-copied to your clipboard.
6. Send that code to your customer (WhatsApp, email, anything).

Each code:
- Works **one time only**.
- Becomes the customer's expiry date the moment they redeem it.
- Is visible in the Licenses page (Available / Used).

When their year runs out, they get a "Your pass has expired" screen and can't
use the app until you sell them and send a new code.

## Step 6 — Install it like an app on a customer's device

The customer doesn't need to install anything from a store. They just open the
URL in their browser and the browser offers an "Install" button.

Two ways to give them the URL:

### Option A — They use your hosted version (easiest)
Deploy Brewly anywhere static-friendly (Vercel, Netlify, Firebase Hosting,
Cloudflare Pages). Share the URL. Done.

### Option B — They run it locally on their own device

This is what you asked for ("local server on the device which it is opened in").

On the customer's machine, after they get a copy of the project folder:

```bash
bun install
bun run build
bun run start          # or: bunx serve dist  (for a static-only build)
```

The terminal prints e.g. `http://localhost:3000`. Open in Chrome/Edge.

### Then "install" it as an app

- **Desktop Chrome / Edge:** click the small "install" icon in the address
  bar, or menu → **Install Brewly**.
- **Android Chrome:** menu (three dots) → **Add to Home screen** → Install.
- **iPhone Safari:** Share button → **Add to Home Screen**.

After install it opens in its own window — no tabs, no address bar — just like
a normal app. The icon you saw in this zip (the little coffee cup) becomes the
home-screen icon.

## Step 7 — "Stay signed in indefinitely"

Already done. Firebase remembers the login on the device until the user clicks
**Sign out**. Closing the browser, restarting the phone, losing internet — none
of that signs them out. They open the app and they're still in.

## Step 8 — Renewing a pass

When a customer's year ends:

1. They pay you again.
2. You go to **Licenses → Generate code**, copy it, send it.
3. They open the app, sign **out**, then click **Create admin account** and use
   the new code with the **same email**.

(If you'd rather have a "renew in place" button, that's a small future tweak —
ask for it next time.)

---

## Troubleshooting

| Problem | Fix |
|---|---|
| "License code is not valid" on signup | Code typed wrong. Codes are A–Z and 2–9 only, dashes optional. The form auto-uppercases. |
| "License code has already been used" | Each code is one-shot. Generate a new one. |
| Install button never appears | The site must be served over `http://localhost` or `https://...`. Plain `file://` won't work. |
| Service worker shows old version after update | DevTools → Application → Service Workers → **Unregister**, then reload. |
| First admin can't sign up | You forgot Step 4 — create the manual `licenses/OWNER-…` document in Firestore first. |

---

That's everything. Sell codes, paste codes, customers install the app on their
own device — done. 🎉
