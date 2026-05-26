import { r as reactExports, j as jsxRuntimeExports } from "./server-D_PWuA0Q.js";
import { d as db, t as toast } from "./router-C9JkuHX-.js";
import { B as Button } from "./button-BYkWoQNs.js";
import { C as Card } from "./card-COu7apNo.js";
import { I as Input } from "./input-DgElnDU0.js";
import { L as Label } from "./label-Bnlh9nGE.js";
import { S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem } from "./select-DCjvnSyi.js";
import { r as rangeFromPreset, F as FileSpreadsheet, e as exportRangeToExcel } from "./excel-DT3-H2mB.js";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
import "./createLucideIcon-jmvEnGxy.js";
import "./index-CVFOLG_W.js";
import "./index-DnkVL8n_.js";
import "./index-DD-7xwET.js";
function ReportsPage() {
  const settings = db.settings.get();
  const all = db.orders.list();
  const [preset, setPreset] = reactExports.useState("month");
  const [from, setFrom] = reactExports.useState("");
  const [to, setTo] = reactExports.useState("");
  const orders = reactExports.useMemo(() => {
    const {
      from: f,
      to: t
    } = rangeFromPreset(preset, from, to);
    return all.filter((o) => {
      const ts = new Date(o.createdAt).getTime();
      return ts >= f.getTime() && ts <= t.getTime();
    });
  }, [all, preset, from, to]);
  const stats = reactExports.useMemo(() => {
    const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
    const itemCounts = /* @__PURE__ */ new Map();
    for (const o of orders) for (const l of o.lines) {
      const cur = itemCounts.get(l.name) ?? {
        qty: 0,
        revenue: 0
      };
      itemCounts.set(l.name, {
        qty: cur.qty + l.quantity,
        revenue: cur.revenue + l.price * l.quantity
      });
    }
    const top = Array.from(itemCounts.entries()).sort((a, b) => b[1].revenue - a[1].revenue).slice(0, 8);
    const byDay = /* @__PURE__ */ new Map();
    for (const o of orders) {
      const d = new Date(o.createdAt).toLocaleDateString();
      byDay.set(d, (byDay.get(d) ?? 0) + o.total);
    }
    return {
      totalRevenue,
      top,
      byDay: Array.from(byDay.entries()).slice(-7)
    };
  }, [orders]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-end justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-3xl", children: "Reports" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-end gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-40", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Range" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: preset, onValueChange: (v) => setPreset(v), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "today", children: "Today" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "week", children: "Last 7 days" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "month", children: "Last month" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "year", children: "Last year" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "all", children: "All time" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "custom", children: "Custom…" })
            ] })
          ] })
        ] }),
        preset === "custom" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "From" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: from, onChange: (e) => setFrom(e.target.value) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "To" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: to, onChange: (e) => setTo(e.target.value) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "premium", onClick: () => {
          exportRangeToExcel(preset, from, to);
          toast.success("Excel exported");
        }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(FileSpreadsheet, { className: "h-4 w-4 mr-2" }),
          "Export Excel"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid md:grid-cols-3 gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Lifetime revenue" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-display text-3xl mt-1", children: [
          settings.currency,
          stats.totalRevenue.toFixed(2)
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Total orders" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display text-3xl mt-1", children: orders.length })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Avg ticket" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-display text-3xl mt-1", children: [
          settings.currency,
          (orders.length ? stats.totalRevenue / orders.length : 0).toFixed(2)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid lg:grid-cols-2 gap-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-xl mb-4", children: "Top sellers" }),
        stats.top.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No sales yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-3", children: stats.top.map(([name, v]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between text-sm mb-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: name }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-muted-foreground", children: [
              v.qty,
              " sold • ",
              settings.currency,
              v.revenue.toFixed(2)
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-2 rounded-full bg-secondary overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-full", style: {
            width: `${Math.min(100, v.revenue / stats.top[0][1].revenue * 100)}%`,
            background: "var(--gradient-warm)"
          } }) })
        ] }, name)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-xl mb-4", children: "Last 7 day revenue" }),
        stats.byDay.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "No sales yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-2", children: stats.byDay.map(([d, v]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex justify-between text-sm border-b border-border pb-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: d }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-display", children: [
            settings.currency,
            v.toFixed(2)
          ] })
        ] }, d)) })
      ] })
    ] })
  ] });
}
export {
  ReportsPage as component
};
