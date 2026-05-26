import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { db, uid, type InventoryItem } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/inventory")({ component: InventoryPage });

function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>(() => db.inventory.list());
  const [draft, setDraft] = useState({ name: "", unit: "pcs", stock: "", lowStockThreshold: "", costPerUnit: "", supplier: "" });

  const persist = (next: InventoryItem[]) => { setItems(next); db.inventory.save(next); };

  const add = () => {
    if (!draft.name) return toast.error("Name required");
    persist([...items, {
      id: uid("i"), name: draft.name.trim(), unit: draft.unit,
      stock: parseFloat(draft.stock) || 0,
      lowStockThreshold: parseFloat(draft.lowStockThreshold) || 0,
      costPerUnit: parseFloat(draft.costPerUnit) || 0,
      supplier: draft.supplier || undefined,
    }]);
    setDraft({ name: "", unit: "pcs", stock: "", lowStockThreshold: "", costPerUnit: "", supplier: "" });
    toast.success("Item added");
  };

  const updateStock = (id: string, stock: number) => persist(items.map(i => i.id === id ? { ...i, stock } : i));

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Inventory</h1>

      <Card className="p-5">
        <h2 className="font-display text-lg mb-4">Add stock item</h2>
        <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-3 items-end">
          <div><Label>Name</Label><Input value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} /></div>
          <div><Label>Unit</Label><Input value={draft.unit} onChange={e => setDraft({ ...draft, unit: e.target.value })} /></div>
          <div><Label>Stock</Label><Input type="number" value={draft.stock} onChange={e => setDraft({ ...draft, stock: e.target.value })} /></div>
          <div><Label>Low @</Label><Input type="number" value={draft.lowStockThreshold} onChange={e => setDraft({ ...draft, lowStockThreshold: e.target.value })} /></div>
          <div><Label>Cost/unit</Label><Input type="number" step="0.01" value={draft.costPerUnit} onChange={e => setDraft({ ...draft, costPerUnit: e.target.value })} /></div>
          <Button onClick={add}><Plus className="h-4 w-4 mr-1" />Add</Button>
        </div>
      </Card>

      <Card className="p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr><th className="py-2">Item</th><th>Unit</th><th>Stock</th><th>Low at</th><th>Cost</th><th></th></tr>
            </thead>
            <tbody>
              {items.map(i => {
                const low = i.stock <= i.lowStockThreshold;
                return (
                  <tr key={i.id} className="border-t border-border">
                    <td className="py-3 font-medium">{i.name}{low && <span className="ml-2 text-xs text-destructive">low</span>}</td>
                    <td>{i.unit}</td>
                    <td><Input className="w-24" type="number" value={i.stock} onChange={e => updateStock(i.id, parseFloat(e.target.value) || 0)} /></td>
                    <td>{i.lowStockThreshold}</td>
                    <td>{i.costPerUnit.toFixed(2)}</td>
                    <td className="text-right">
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => persist(items.filter(x => x.id !== i.id))}><Trash2 className="h-4 w-4" /></Button>
                    </td>
                  </tr>
                );
              })}
              {items.length === 0 && <tr><td colSpan={6} className="text-center py-6 text-muted-foreground">No inventory yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
