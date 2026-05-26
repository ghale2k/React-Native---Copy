// Simple offline license codes. A code carries its plan + expiry date and a
// signature made from VITE_LICENSE_SECRET. The owner generates codes with the
// standalone code-generator.html using the same secret. No Firestore is used.

export interface UserLicenseFields {
  licenseCode?: string;
  licenseRedeemedAt?: string;
  licenseExpiresAt?: string;
}

const SECRET = (import.meta.env.VITE_LICENSE_SECRET as string | undefined) ?? "";
const EPOCH = Date.UTC(2025, 0, 1);
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const PLAN_DAYS = { M: 31, Y: 365 } as const;
type PlanKey = keyof typeof PLAN_DAYS;

function normalize(code: string) {
  return code.trim().toUpperCase().replace(/[^A-Z2-9]/g, "");
}

function group(code: string): string {
  return code.match(/.{1,4}/g)!.join("-");
}

function encodeBase32(num: number, length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out = ALPHABET[num & 31] + out;
    num = Math.floor(num / 32);
  }
  return out;
}

function decodeBase32(value: string): number {
  let out = 0;
  for (const ch of value) {
    const idx = ALPHABET.indexOf(ch);
    if (idx < 0) throw new Error("Invalid character in license code");
    out = out * 32 + idx;
  }
  return out;
}

function simpleHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function signature(secret: string, plan: PlanKey, expiry: string, random: string): string {
  const one = simpleHash(`${secret}|${plan}|${expiry}|${random}|brewly`);
  const two = simpleHash(`${random}|${expiry}|${plan}|${secret}|license`);
  return encodeBase32((one ^ two) >>> 0, 6).slice(-6);
}

function parseCode(code: string) {
  const clean = normalize(code);
  if (clean.length !== 16) throw new Error("License code must be 16 characters");
  const plan = clean[0] as PlanKey;
  if (!(plan in PLAN_DAYS)) throw new Error("License code must start with M or Y");
  const expiry = clean.slice(1, 5);
  const random = clean.slice(5, 10);
  const sig = clean.slice(10, 16);
  return { clean, plan, expiry, random, sig };
}

export async function generateCode(secret: string, durationDays: number | "month" | "year"): Promise<{ code: string; expiresAt: string; plan: "month" | "year" }> {
  const plan: PlanKey = durationDays === "month" ? "M" : durationDays === "year" ? "Y" : durationDays <= 31 ? "M" : "Y";
  const days = typeof durationDays === "number" ? durationDays : PLAN_DAYS[plan];
  const expiryDay = Math.floor((Date.now() + days * 86400000 - EPOCH) / 86400000);
  if (expiryDay < 0 || expiryDay > 0xffff) throw new Error("Duration out of range");
  const expiry = encodeBase32(expiryDay, 4);
  const random = encodeBase32(Math.floor(Math.random() * 33554432), 5);
  const sig = signature(secret, plan, expiry, random);
  return { code: group(`${plan}${expiry}${random}${sig}`), expiresAt: new Date(EPOCH + expiryDay * 86400000).toISOString(), plan: plan === "M" ? "month" : "year" };
}

export async function validateLicense(rawCode: string): Promise<{ expiresAt: string; plan: "month" | "year" }> {
  if (!SECRET) throw new Error("VITE_LICENSE_SECRET is not set in your .env file.");
  if (!normalize(rawCode)) throw new Error("Please enter your license code.");
  const parsed = parseCode(rawCode);
  const expected = signature(SECRET, parsed.plan, parsed.expiry, parsed.random);
  if (parsed.sig !== expected) throw new Error("That license code is not valid.");
  const expiryDay = decodeBase32(parsed.expiry);
  const expiresAt = new Date(EPOCH + expiryDay * 86400000);
  if (expiresAt.getTime() < Date.now()) throw new Error("This license code has expired.");
  return { expiresAt: expiresAt.toISOString(), plan: parsed.plan === "M" ? "month" : "year" };
}

export async function redeemLicense(rawCode: string, _userId: string): Promise<UserLicenseFields> {
  const code = normalize(rawCode);
  const { expiresAt } = await validateLicense(code);
  return {
    licenseCode: code,
    licenseRedeemedAt: new Date().toISOString(),
    licenseExpiresAt: expiresAt,
  };
}

export function isLicenseActive(expiresAt?: string): boolean {
  if (!expiresAt) return false;
  return new Date(expiresAt).getTime() > Date.now();
}

export function daysUntilExpiry(expiresAt?: string): number {
  if (!expiresAt) return 0;
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86400000));
}
