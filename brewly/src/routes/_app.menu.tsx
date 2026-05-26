import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { db, uid, type MenuItem } from "@/lib/storage";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, Pencil, Check, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/menu")({ component: MenuPage });

function MenuPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<MenuItem[]>(() => db.menu.list());
  const [draft, setDraft] = useState({ name: "", category: "", price: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState({ name: "", category: "", price: "" });
  const settings = db.settings.get();

  const canEdit = user?.role === "admin" || user?.role === "manager";

  useEffect(() => {
    if (user && !canEdit) navigate({ to: "/" });
  }, [user, canEdit, navigate]);

  const persist = (next: MenuItem[]) => { setItems(next); db.menu.save(next); };

  const add = () => {
    if (!draft.name || !draft.category || !draft.price) return toast.error("Fill all fields");
    const price = parseFloat(draft.price);
    if (isNaN(price) || price < 0) return toast.error("Invalid price");
    persist([...items, { id: uid("m"), name: draft.name.trim(), category: draft.category.trim(), price, available: true }]);
    setDraft({ name: "", category: "", price: "" });
    toast.success("Item added");
  };

  const startEdit = (it: MenuItem) => {
    setEditingId(it.id);
    setEditDraft({ name: it.name, category: it.category, price: it.price.toString() });
  };

  const saveEdit = () => {
    if (!editingId) return;
    const price = parseFloat(editDraft.price);
    if (!editDraft.name.trim() || !editDraft.category.trim() || isNaN(price) || price < 0) {
      return toast.error("Invalid values");
    }
    persist(items.map(x => x.id === editingId ? { ...x, name: editDraft.name.trim(), category: editDraft.category.trim(), price } : x));
    setEditingId(null);
    toast.success("Item updated");
  };

  if (!canEdit) return null;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Menu</h1>

      <Card className="p-5">
        <h2 className="font-display text-lg mb-4">Add menu item</h2>
        <div className="grid sm:grid-cols-4 gap-3 items-end">
          <div><Label>Name</Label><Input value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} /></div>
          <div><Label>Category</Label><Input value={draft.category} onChange={e => setDraft({ ...draft, category: e.target.value })} placeholder="Coffee" /></div>
          <div><Label>Price</Label><Input type="number" step="0.01" value={draft.price} onChange={e => setDraft({ ...draft, price: e.target.value })} /></div>
          <Button onClick={add}><Plus className="h-4 w-4 mr-1" />Add</Button>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-display text-lg mb-4">All items ({items.length})</h2>
        <div className="grid md:grid-cols-2 gap-3">
          {items.map(it => editingId === it.id ? (
            <div key={it.id} className="p-3 rounded-lg border border-border bg-background space-y-2">
              <div className="grid grid-cols-3 gap-2">
                <Input value={editDraft.name} onChange={e => setEditDraft({ ...editDraft, name: e.target.value })} placeholder="Name" />
                <Input value={editDraft.category} onChange={e => setEditDraft({ ...editDraft, category: e.target.value })} placeholder="Category" />
                <Input type="number" step="0.01" value={editDraft.price} onChange={e => setEditDraft({ ...editDraft, price: e.target.value })} placeholder="Price" />
              </div>
              <div className="flex gap-2 justify-end">
                <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}><X className="h-4 w-4 mr-1" />Cancel</Button>
                <Button size="sm" onClick={saveEdit}><Check className="h-4 w-4 mr-1" />Save</Button>
              </div>
            </div>
          ) : (
            <div key={it.id} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-background">
              <div className="flex-1">
                <p className="font-medium">{it.name} <span className="text-xs text-muted-foreground">• {it.category}</span></p>
                <p className="text-sm text-primary font-display">{settings.currency}{it.price.toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-1">
                <Switch checked={it.available} onCheckedChange={v => persist(items.map(x => x.id === it.id ? { ...x, available: v } : x))} />
                <Button variant="ghost" size="icon" onClick={() => startEdit(it)}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => persist(items.filter(x => x.id !== it.id))}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
          {items.length === 0 && <p className="text-sm text-muted-foreground col-span-full text-center py-6">No items yet.</p>}
        </div>
      </Card>
    </div>
  );
}
