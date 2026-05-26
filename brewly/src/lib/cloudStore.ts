// Firestore-backed shared store for menu / inventory / orders / settings.
// Falls back to local storage when Firebase isn't configured.
import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, setDoc, deleteDoc, getDocs } from "firebase/firestore";
import { firestore, isFirebaseConfigured } from "./firebase";
import { db as localDb, type MenuItem, type InventoryItem, type Order, type Settings } from "./storage";

export type Collection = "menu" | "inventory" | "orders";

export function useCollection<T extends { id: string }>(name: Collection, localList: () => T[]): T[] {
  const [items, setItems] = useState<T[]>(() => localList());
  useEffect(() => {
    if (!isFirebaseConfigured) {
      const f = () => setItems(localList());
      window.addEventListener("cafe:storage", f);
      return () => window.removeEventListener("cafe:storage", f);
    }
    const unsub = onSnapshot(collection(firestore, name), (snap) => {
      setItems(snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<T, "id">) })) as T[]);
    });
    return () => unsub();
  }, [name]);
  return items;
}

export async function upsertDoc<T extends { id: string }>(name: Collection, item: T) {
  if (!isFirebaseConfigured) {
    const list = name === "menu" ? localDb.menu.list() : name === "inventory" ? localDb.inventory.list() : localDb.orders.list();
    const next = [...list.filter(x => x.id !== item.id), item];
    if (name === "menu") localDb.menu.save(next as MenuItem[]);
    else if (name === "inventory") localDb.inventory.save(next as InventoryItem[]);
    else localDb.orders.save(next as Order[]);
    return;
  }
  const { id, ...rest } = item;
  await setDoc(doc(firestore, name, id), rest);
}

export async function removeDoc(name: Collection, id: string) {
  if (!isFirebaseConfigured) {
    if (name === "menu") localDb.menu.save(localDb.menu.list().filter(x => x.id !== id));
    else if (name === "inventory") localDb.inventory.save(localDb.inventory.list().filter(x => x.id !== id));
    else localDb.orders.save(localDb.orders.list().filter(x => x.id !== id));
    return;
  }
  await deleteDoc(doc(firestore, name, id));
}

export async function saveAll<T extends { id: string }>(name: Collection, items: T[]) {
  // Bulk upsert (used by inventory edits etc.)
  await Promise.all(items.map(i => upsertDoc(name, i)));
}

export async function getSettings(): Promise<Settings> {
  if (!isFirebaseConfigured) return localDb.settings.get();
  const snap = await getDocs(collection(firestore, "settings"));
  const main = snap.docs.find(d => d.id === "main");
  return (main?.data() as Settings) ?? localDb.settings.get();
}

export async function setSettings(s: Settings) {
  localDb.settings.set(s);
  if (isFirebaseConfigured) await setDoc(doc(firestore, "settings", "main"), s);
}
