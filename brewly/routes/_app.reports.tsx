import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { db } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { exportRangeToExcel, rangeFromPreset, type RangePreset } from "@/lib/excel";
import { FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/reports")({ component: ReportsPage });

function ReportsPage() {
  const settings = db.settings.get();
  const all = db.orders.list();
  const [preset, setPreset] = useState<RangePreset>("month");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const orders = useMemo(() => {
    const { from: f, to: t } = rangeFromPreset(preset, from, to);
    return all.filter(o => {
      const ts = new Date(o.createdAt).getTime();
      return ts >= f.getTime() && ts <= t.getTime();
    });
  }, [all, preset, from, to]);

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
    const itemCounts = new Map<string, { qty: number; revenue: number }>();
    for (const o of orders) for (const l of o.lines) {
      const cur = itemCounts.get(l.name) ?? { qty: 0, revenue: 0 };
      itemCounts.set(l.name, { qty: cur.qty + l.quantity, revenue: cur.revenue + l.price * l.quantity });
    }
    const top = Array.from(itemCounts.entries()).sort((a, b) => b[1].revenue - a[1].revenue).slice(0, 8);

    const byDay = new Map<string, number>();
    for (const o of orders) {
      const d = new Date(o.createdAt).toLocaleDateString();
      byDay.set(d, (byDay.get(d) ?? 0) + o.total);
    }
    return { totalRevenue, top, byDay: Array.from(byDay.entries()).slice(-7) };
  }, [orders]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl">Reports</h1>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-40">
            <Label>Range</Label>
            <Select value={preset} onValueChange={(v) => setPreset(v as RangePreset)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">Last 7 days</SelectItem>
                <SelectItem value="month">Last month</SelectItem>
                <SelectItem value="year">Last year</SelectItem>
                <SelectItem value="all">All time</SelectItem>
                <SelectItem value="custom">Custom…</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {preset === "custom" && (
            <>
              <div><Label>From</Label><Input type="date" value={from} onChange={e => setFrom(e.target.value)} /></div>
              <div><Label>To</Label><Input type="date" value={to} onChange={e => setTo(e.target.value)} /></div>
            </>
          )}
          <Button variant="premium" onClick={() => { exportRangeToExcel(preset, from, to); toast.success("Excel exported"); }}>
            <FileSpreadsheet className="h-4 w-4 mr-2" />Export Excel
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="p-5"><p className="text-xs text-muted-foreground">Lifetime revenue</p><p className="font-display text-3xl mt-1">{settings.currency}{stats.totalRevenue.toFixed(2)}</p></Card>
        <Card className="p-5"><p className="text-xs text-muted-foreground">Total orders</p><p className="font-display text-3xl mt-1">{orders.length}</p></Card>
        <Card className="p-5"><p className="text-xs text-muted-foreground">Avg ticket</p><p className="font-display text-3xl mt-1">{settings.currency}{(orders.length ? stats.totalRevenue / orders.length : 0).toFixed(2)}</p></Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h2 className="font-display text-xl mb-4">Top sellers</h2>
          {stats.top.length === 0 ? <p className="text-sm text-muted-foreground">No sales yet.</p> : (
            <ul className="space-y-3">
              {stats.top.map(([name, v]) => (
                <li key={name}>
                  <div className="flex justify-between text-sm mb-1"><span>{name}</span><span className="text-muted-foreground">{v.qty} sold • {settings.currency}{v.revenue.toFixed(2)}</span></div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full" style={{ width: `${Math.min(100, (v.revenue / stats.top[0][1].revenue) * 100)}%`, background: "var(--gradient-warm)" }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="font-display text-xl mb-4">Last 7 day revenue</h2>
          {stats.byDay.length === 0 ? <p className="text-sm text-muted-foreground">No sales yet.</p> : (
            <ul className="space-y-2">
              {stats.byDay.map(([d, v]) => (
                <li key={d} className="flex justify-between text-sm border-b border-border pb-1">
                  <span>{d}</span><span className="font-display">{settings.currency}{v.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
