// Activation-code (timed pass) system.
// The admin uses the in-app License Generator (Settings → "Pass codes") to create
// codes — no manual Firestore work needed. Each /licenses/{CODE} doc stores its own
// duration so different codes can grant different lengths (1 month / 3 months / 1 year…).

import {
  doc, getDoc, runTransaction, serverTimestamp, collection, getDocs, query, orderBy, deleteDoc,
} from "firebase/firestore";
import { firestore } from "./firebase";

export interface LicenseInfo {
  code: string;
  activatedAt: string;
  expiresAt: string; // ISO
  activatedBy: string; // uid
}

export interface LicenseRecord {
  code: string;
  durationDays: number;
  used: boolean;
  createdAt?: string;
  activatedBy?: string;
  activatedAt?: string;
  expiresAt?: string;
  note?: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_DAYS = 365;

export function normalizeCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

/** Generate a friendly random code like BRW-7K3Q-9XPM. */
export function generateCode(prefix = "BRW"): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I/L
  const block = (n: number) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `${prefix}-${block(4)}-${block(4)}`;
}

/** Admin: create a fresh, unused license with a chosen duration in days. */
export async function createLicense(durationDays: number, opts: { prefix?: string; note?: string } = {}): Promise<LicenseRecord> {
  if (!Number.isFinite(durationDays) || durationDays < 1) throw new Error("Duration must be at least 1 day.");
  const code = generateCode(opts.prefix);
  const ref = doc(firestore, "licenses", code);
  const now = new Date().toISOString();
  const record = {
    used: false,
    durationDays: Math.floor(durationDays),
    createdAt: now,
    note: opts.note ?? "",
  };
  await runTransaction(firestore, async (tx) => {
    const existing = await tx.get(ref);
    if (existing.exists()) throw new Error("Code collision — try again.");
    tx.set(ref, { ...record, createdServerAt: serverTimestamp() });
  });
  return { code, ...record };
}

export async function listLicenses(): Promise<LicenseRecord[]> {
  const snap = await getDocs(query(collection(firestore, "licenses"), orderBy("createdAt", "desc")));
  return snap.docs.map(d => {
    const data = d.data() as Partial<LicenseRecord>;
    return {
      code: d.id,
      durationDays: data.durationDays ?? DEFAULT_DAYS,
      used: !!data.used,
      createdAt: data.createdAt,
      activatedBy: data.activatedBy,
      activatedAt: data.activatedAt,
      expiresAt: data.expiresAt,
      note: data.note,
    };
  });
}

export async function deleteLicense(code: string): Promise<void> {
  await deleteDoc(doc(firestore, "licenses", normalizeCode(code)));
}

/** Throws on invalid / used / missing code. Returns the bound license info on success. */
export async function claimLicense(rawCode: string, uid: string): Promise<LicenseInfo> {
  const code = normalizeCode(rawCode);
  if (!code) throw new Error("Activation code is required.");
  const ref = doc(firestore, "licenses", code);

  return await runTransaction(firestore, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error("Invalid activation code.");
    const data = snap.data() as { used?: boolean; activatedBy?: string; durationDays?: number };
    if (data.used) {
      if (data.activatedBy !== uid) throw new Error("This activation code has already been used.");
    }
    const days = data.durationDays && data.durationDays > 0 ? data.durationDays : DEFAULT_DAYS;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + days * DAY_MS);
    const info: LicenseInfo = {
      code,
      activatedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      activatedBy: uid,
    };
    tx.set(ref, {
      used: true,
      activatedBy: uid,
      activatedAt: info.activatedAt,
      expiresAt: info.expiresAt,
      durationDays: days,
      claimedServerAt: serverTimestamp(),
    }, { merge: true });
    return info;
  });
}

export async function fetchLicenseForUser(uid: string, code: string): Promise<LicenseInfo | null> {
  const ref = doc(firestore, "licenses", normalizeCode(code));
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const d = snap.data() as { activatedBy?: string; activatedAt?: string; expiresAt?: string };
  if (d.activatedBy !== uid || !d.activatedAt || !d.expiresAt) return null;
  return { code: normalizeCode(code), activatedBy: uid, activatedAt: d.activatedAt, expiresAt: d.expiresAt };
}

export function isLicenseValid(info: LicenseInfo | null | undefined): boolean {
  if (!info?.expiresAt) return false;
  return new Date(info.expiresAt).getTime() > Date.now();
}

export function daysRemaining(info: { expiresAt: string }): number {
  const ms = new Date(info.expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / DAY_MS));
}
