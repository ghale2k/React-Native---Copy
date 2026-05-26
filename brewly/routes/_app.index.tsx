import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { db } from "@/lib/storage";
import { Card } from "@/components/ui/card";
import { ShoppingCart, DollarSign, Boxes, AlertTriangle, ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/_app/")({ component: Dashboard });

function Dashboard() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const f = () => setTick(t => t + 1);
    window.addEventListener("cafe:storage", f);
    return () => window.removeEventListener("cafe:storage", f);
  }, []);

  const settings = db.settings.get();
  const orders = db.orders.list();
  const today = new Date().toDateString();
  const todayOrders = orders.filter(o => new Date(o.createdAt).toDateString() === today);
  const revenue = todayOrders.reduce((s, o) => s + o.total, 0);
  const inventory = db.inventory.list();
  const lowStock = inventory.filter(i => i.stock <= i.lowStockThreshold);

  const stats = [
    { label: "Today's revenue", value: `${settings.currency}${revenue.toFixed(2)}`, icon: DollarSign, accent: true },
    { label: "Orders today", value: todayOrders.length, icon: ShoppingCart },
    { label: "Inventory items", value: inventory.length, icon: Boxes },
    { label: "Low stock", value: lowStock.length, icon: AlertTriangle },
  ];

  return (
    <div key={tick} className="space-y-8">
      <div>
        <p className="text-sm text-muted-foreground">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
        <h1 className="font-display text-4xl mt-1">{settings.cafeName}</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.label} className={`p-5 ${s.accent ? "text-primary-foreground" : ""}`} style={s.accent ? { background: "var(--gradient-warm)" } : undefined}>
            <div className="flex items-center justify-between mb-3">
              <s.icon className="h-5 w-5 opacity-80" />
            </div>
            <p className="text-2xl md:text-3xl font-display">{s.value}</p>
            <p className={`text-xs mt-1 ${s.accent ? "opacity-90" : "text-muted-foreground"}`}>{s.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl">Recent orders</h2>
            <Link to="/pos" className="text-sm text-primary inline-flex items-center gap-1 hover:underline">New order <ArrowUpRight className="h-3 w-3" /></Link>
          </div>
          {orders.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No orders yet. Head to POS to ring up your first sale.</p>
          ) : (
            <ul className="divide-y divide-border">
              {orders.slice(-6).reverse().map(o => (
                <li key={o.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{o.lines.map(l => `${l.quantity}× ${l.name}`).join(", ") || "—"}</p>
                    <p className="text-xs text-muted-foreground">{new Date(o.createdAt).toLocaleString()} • {o.cashierName}</p>
                  </div>
                  <span className="font-display text-lg">{settings.currency}{o.total.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-xl mb-4">Low stock</h2>
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted-foreground">Everything is well stocked.</p>
          ) : (
            <ul className="space-y-3">
              {lowStock.map(i => (
                <li key={i.id} className="flex items-center justify-between text-sm">
                  <span>{i.name}</span>
                  <span className="text-destructive font-medium">{i.stock} {i.unit}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
