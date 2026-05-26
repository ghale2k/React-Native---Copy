import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { db, uid, type MenuItem, type OrderLine } from "@/lib/storage";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Plus, Minus, Trash2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/pos")({ component: POSPage });

function POSPage() {
  const { user } = useAuth();
  const [menu] = useState<MenuItem[]>(() => db.menu.list().filter(m => m.available));
  const [cart, setCart] = useState<OrderLine[]>([]);
  const [table, setTable] = useState("");
  const [activeCat, setActiveCat] = useState<string>("All");
  const settings = db.settings.get();

  const categories = useMemo(() => ["All", ...Array.from(new Set(menu.map(m => m.category)))], [menu]);
  const visible = activeCat === "All" ? menu : menu.filter(m => m.category === activeCat);

  const add = (m: MenuItem) => setCart(c => {
    const existing = c.find(l => l.menuItemId === m.id);
    if (existing) return c.map(l => l.menuItemId === m.id ? { ...l, quantity: l.quantity + 1 } : l);
    return [...c, { menuItemId: m.id, name: m.name, price: m.price, quantity: 1 }];
  });
  const change = (id: string, delta: number) =>
    setCart(c => c.flatMap(l => l.menuItemId === id ? (l.quantity + delta <= 0 ? [] : [{ ...l, quantity: l.quantity + delta }]) : [l]));
  const remove = (id: string) => setCart(c => c.filter(l => l.menuItemId !== id));

  const subtotal = cart.reduce((s, l) => s + l.price * l.quantity, 0);
  const tax = subtotal * (settings.taxRate / 100);
  const total = subtotal + tax;

  const checkout = (paymentMethod: "cash" | "card") => {
    if (cart.length === 0) return toast.error("Cart is empty");
    const orders = db.orders.list();
    orders.push({
      id: uid("o"), table: table || undefined, lines: cart, subtotal, tax, total,
      paymentMethod, cashierId: user!.id, cashierName: user!.fullName, createdAt: new Date().toISOString(),
    });
    db.orders.save(orders);
    setCart([]); setTable("");
    toast.success(`Order completed • ${settings.currency}${total.toFixed(2)}`);
  };

  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-6">
      <div>
        <h1 className="font-display text-3xl mb-4">Point of Sale</h1>
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {categories.map(c => (
            <button key={c} onClick={() => setActiveCat(c)}
              className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition ${activeCat === c ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
          {visible.map(m => (
            <button key={m.id} onClick={() => add(m)}
              className="text-left p-4 rounded-xl bg-card border border-border hover:border-primary hover:shadow-[var(--shadow-cozy)] transition">
              <p className="font-medium">{m.name}</p>
              <p className="text-xs text-muted-foreground mb-2">{m.category}</p>
              <p className="font-display text-lg text-primary">{settings.currency}{m.price.toFixed(2)}</p>
            </button>
          ))}
          {visible.length === 0 && <p className="text-sm text-muted-foreground col-span-full py-8 text-center">No items. Add some in Menu.</p>}
        </div>
      </div>

      <Card className="p-5 h-fit lg:sticky lg:top-6">
        <div className="flex items-center gap-2 mb-4">
          <ShoppingCart className="h-5 w-5" />
          <h2 className="font-display text-xl">Order</h2>
        </div>
        <Input placeholder="Table / Customer (optional)" value={table} onChange={e => setTable(e.target.value)} className="mb-4" />
        {cart.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">Tap items to add them.</p>
        ) : (
          <ul className="space-y-2 max-h-72 overflow-auto">
            {cart.map(l => (
              <li key={l.menuItemId} className="flex items-center gap-2 text-sm">
                <div className="flex-1">
                  <p className="font-medium">{l.name}</p>
                  <p className="text-xs text-muted-foreground">{settings.currency}{l.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => change(l.menuItemId, -1)}><Minus className="h-3 w-3" /></Button>
                  <span className="w-6 text-center">{l.quantity}</span>
                  <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => change(l.menuItemId, 1)}><Plus className="h-3 w-3" /></Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => remove(l.menuItemId)}><Trash2 className="h-3 w-3" /></Button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="border-t border-border mt-4 pt-4 space-y-1 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{settings.currency}{subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Tax ({settings.taxRate}%)</span><span>{settings.currency}{tax.toFixed(2)}</span></div>
          <div className="flex justify-between font-display text-xl pt-1"><span>Total</span><span>{settings.currency}{total.toFixed(2)}</span></div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-4">
          <Button variant="outline" onClick={() => checkout("cash")}>Cash</Button>
          <Button onClick={() => checkout("card")}>Card</Button>
        </div>
      </Card>
    </div>
  );
}
