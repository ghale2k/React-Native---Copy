// Per-device local storage layer for the cafe management app.
// Everything lives in localStorage under a single namespaced key per table.

export type Role = "admin" | "manager" | "cashier" | "waiter";

export interface User {
  id: string;
  username: string;
  passwordHash: string; // sha-256 hex
  fullName: string;
  role: Role;
  createdAt: string;
  // License/Pass system (admins are auto-licensed; staff inherit org license)
  licenseCode?: string;
  licenseRedeemedAt?: string;
  licenseExpiresAt?: string; // ISO date when the paid pass expires
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description?: string;
  available: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string; // kg, L, pcs
  stock: number;
  lowStockThreshold: number;
  costPerUnit: number;
  supplier?: string;
}

export interface OrderLine {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  table?: string;
  lines: OrderLine[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: "cash" | "card" | "other";
  cashierId: string;
  cashierName: string;
  createdAt: string;
}

const KEYS = {
  users: "cafe.users",
  session: "cafe.session",
  menu: "cafe.menu",
  inventory: "cafe.inventory",
  orders: "cafe.orders",
  settings: "cafe.settings",
} as const;

export interface Settings {
  cafeName: string;
  taxRate: number; // percentage
  currency: string;
}

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw) as T; } catch { return fallback; }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("cafe:storage", { detail: { key } }));
}

export const db = {
  users: {
    list: () => read<User[]>(KEYS.users, []),
    save: (u: User[]) => write(KEYS.users, u),
  },
  menu: {
    list: () => read<MenuItem[]>(KEYS.menu, []),
    save: (m: MenuItem[]) => write(KEYS.menu, m),
  },
  inventory: {
    list: () => read<InventoryItem[]>(KEYS.inventory, []),
    save: (i: InventoryItem[]) => write(KEYS.inventory, i),
  },
  orders: {
    list: () => read<Order[]>(KEYS.orders, []),
    save: (o: Order[]) => write(KEYS.orders, o),
  },
  settings: {
    get: (): Settings => read<Settings>(KEYS.settings, { cafeName: "My Cafe", taxRate: 5, currency: "$" }),
    set: (s: Settings) => write(KEYS.settings, s),
  },
  session: {
    get: () => read<{ userId: string } | null>(KEYS.session, null),
    set: (s: { userId: string } | null) => write(KEYS.session, s),
  },
};

export async function hashPassword(password: string): Promise<string> {
  const buf = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join("");
}

export function uid(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// Seed defaults on first run
export function seedDefaults() {
  if (db.menu.list().length === 0) {
    db.menu.save([
      { id: uid("m"), name: "Espresso", category: "Coffee", price: 3.0, available: true, description: "Single shot" },
      { id: uid("m"), name: "Cappuccino", category: "Coffee", price: 4.5, available: true },
      { id: uid("m"), name: "Latte", category: "Coffee", price: 4.75, available: true },
      { id: uid("m"), name: "Croissant", category: "Pastry", price: 3.25, available: true },
      { id: uid("m"), name: "Avocado Toast", category: "Food", price: 8.5, available: true },
      { id: uid("m"), name: "Chai Tea", category: "Tea", price: 3.75, available: true },
    ]);
  }
  if (db.inventory.list().length === 0) {
    db.inventory.save([
      { id: uid("i"), name: "Coffee Beans", unit: "kg", stock: 12, lowStockThreshold: 3, costPerUnit: 18 },
      { id: uid("i"), name: "Milk", unit: "L", stock: 20, lowStockThreshold: 5, costPerUnit: 1.2 },
      { id: uid("i"), name: "Sugar", unit: "kg", stock: 8, lowStockThreshold: 2, costPerUnit: 1.0 },
      { id: uid("i"), name: "Croissants", unit: "pcs", stock: 24, lowStockThreshold: 10, costPerUnit: 1.1 },
    ]);
  }
}
