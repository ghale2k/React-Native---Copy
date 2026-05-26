import * as XLSX from "xlsx";
import { db } from "./storage";

export type RangePreset = "today" | "week" | "month" | "year" | "all" | "custom";

export function rangeFromPreset(preset: RangePreset, customFrom?: string, customTo?: string): { from: Date; to: Date } {
  const now = new Date();
  const to = new Date(now); to.setHours(23, 59, 59, 999);
  const from = new Date(now); from.setHours(0, 0, 0, 0);
  switch (preset) {
    case "today": return { from, to };
    case "week": { const d = new Date(from); d.setDate(d.getDate() - 6); return { from: d, to }; }
    case "month": { const d = new Date(from); d.setMonth(d.getMonth() - 1); return { from: d, to }; }
    case "year": { const d = new Date(from); d.setFullYear(d.getFullYear() - 1); return { from: d, to }; }
    case "all": return { from: new Date(0), to };
    case "custom": {
      const f = customFrom ? new Date(customFrom) : new Date(0);
      const t = customTo ? new Date(customTo) : to;
      f.setHours(0, 0, 0, 0); t.setHours(23, 59, 59, 999);
      return { from: f, to: t };
    }
  }
}

function fmtDate(d: Date) { return d.toISOString().slice(0, 10); }

export function exportRangeToExcel(preset: RangePreset, customFrom?: string, customTo?: string) {
  const { from, to } = rangeFromPreset(preset, customFrom, customTo);
  const wb = XLSX.utils.book_new();

  const settings = db.settings.get();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([{ ...settings, rangeFrom: fmtDate(from), rangeTo: fmtDate(to), preset }]), "Settings");

  const users = db.users.list().map(({ passwordHash, ...rest }) => ({ ...rest, passwordHash }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(users), "Users");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(db.menu.list()), "Menu");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(db.inventory.list()), "Inventory");

  const orders = db.orders.list().filter(o => {
    const t = new Date(o.createdAt).getTime();
    return t >= from.getTime() && t <= to.getTime();
  });

  const flatOrders = orders.flatMap(o =>
    o.lines.length === 0
      ? [{ orderId: o.id, date: o.createdAt, table: o.table, cashier: o.cashierName, item: "", qty: 0, price: 0, subtotal: o.subtotal, tax: o.tax, total: o.total, payment: o.paymentMethod }]
      : o.lines.map(l => ({
          orderId: o.id, date: o.createdAt, table: o.table ?? "", cashier: o.cashierName,
          item: l.name, qty: l.quantity, price: l.price,
          subtotal: o.subtotal, tax: o.tax, total: o.total, payment: o.paymentMethod,
        }))
  );
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(flatOrders), "Orders");

  // Daily summary inside the range
  const byDay = new Map<string, { revenue: number; orders: number }>();
  for (const o of orders) {
    const d = new Date(o.createdAt).toISOString().slice(0, 10);
    const cur = byDay.get(d) ?? { revenue: 0, orders: 0 };
    byDay.set(d, { revenue: cur.revenue + o.total, orders: cur.orders + 1 });
  }
  const summary = Array.from(byDay.entries()).sort().map(([date, v]) => ({ date, orders: v.orders, revenue: +v.revenue.toFixed(2) }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summary), "Daily summary");

  const filename = `brewly-${preset}-${fmtDate(from)}_to_${fmtDate(to)}.xlsx`;
  XLSX.writeFile(wb, filename);
}

// Back-compat: full export
export function exportAllToExcel(filename = `brewly-all-${fmtDate(new Date())}.xlsx`) {
  // delegate via "all" preset but allow caller to override filename
  const wb = XLSX.utils.book_new();
  const settings = db.settings.get();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([settings]), "Settings");
  const users = db.users.list().map(({ passwordHash, ...rest }) => ({ ...rest, passwordHash }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(users), "Users");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(db.menu.list()), "Menu");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(db.inventory.list()), "Inventory");
  const flatOrders = db.orders.list().flatMap(o =>
    o.lines.length === 0
      ? [{ orderId: o.id, date: o.createdAt, table: o.table, cashier: o.cashierName, item: "", qty: 0, price: 0, subtotal: o.subtotal, tax: o.tax, total: o.total, payment: o.paymentMethod }]
      : o.lines.map(l => ({
          orderId: o.id, date: o.createdAt, table: o.table ?? "", cashier: o.cashierName,
          item: l.name, qty: l.quantity, price: l.price,
          subtotal: o.subtotal, tax: o.tax, total: o.total, payment: o.paymentMethod,
        }))
  );
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(flatOrders), "Orders");
  XLSX.writeFile(wb, filename);
}

/* =========================================================================
 * Brewly proprietary backup format (.brewly)
 * Structure: ASCII header "BRWLY1\n" + base64(JSON payload).
 * Not human-readable, app-specific, prevents accidental edits.
 * ========================================================================= */
const BRWLY_HEADER = "BRWLY1\n";

function toB64(str: string) {
  if (typeof window !== "undefined" && "btoa" in window) {
    return window.btoa(unescape(encodeURIComponent(str)));
  }
  // @ts-ignore
  return Buffer.from(str, "utf-8").toString("base64");
}
function fromB64(b64: string) {
  if (typeof window !== "undefined" && "atob" in window) {
    return decodeURIComponent(escape(window.atob(b64)));
  }
  // @ts-ignore
  return Buffer.from(b64, "base64").toString("utf-8");
}

export function exportBackupBrewly(filename = `brewly-backup-${fmtDate(new Date())}.brewly`) {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: db.settings.get(),
    users: db.users.list(),
    menu: db.menu.list(),
    inventory: db.inventory.list(),
    orders: db.orders.list(),
  };
  const body = BRWLY_HEADER + toB64(JSON.stringify(payload));
  const blob = new Blob([body], { type: "application/octet-stream" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export async function importBackupBrewly(file: File) {
  const text = await file.text();
  if (!text.startsWith(BRWLY_HEADER)) throw new Error("Not a valid Brewly backup file");
  const data = JSON.parse(fromB64(text.slice(BRWLY_HEADER.length)));
  if (!data || data.version !== 1) throw new Error("Unsupported backup version");
  if (data.settings) db.settings.set(data.settings);
  if (Array.isArray(data.users)) db.users.save(data.users);
  if (Array.isArray(data.menu)) db.menu.save(data.menu);
  if (Array.isArray(data.inventory)) db.inventory.save(data.inventory);
  if (Array.isArray(data.orders)) db.orders.save(data.orders);
}
