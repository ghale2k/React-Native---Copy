import { r as reactExports, j as jsxRuntimeExports } from "./server-D_PWuA0Q.js";
import { d as db, L as Link } from "./router-C9JkuHX-.js";
import { C as Card } from "./card-COu7apNo.js";
import { c as createLucideIcon } from "./createLucideIcon-jmvEnGxy.js";
import { S as ShoppingCart } from "./shopping-cart-CpRSKh7C.js";
import { B as Boxes } from "./boxes-yLsxirez.js";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
const __iconNode$2 = [
  ["path", { d: "M7 7h10v10", key: "1tivn9" }],
  ["path", { d: "M7 17 17 7", key: "1vkiza" }]
];
const ArrowUpRight = createLucideIcon("arrow-up-right", __iconNode$2);
const __iconNode$1 = [
  ["line", { x1: "12", x2: "12", y1: "2", y2: "22", key: "7eqyqh" }],
  ["path", { d: "M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6", key: "1b0p4s" }]
];
const DollarSign = createLucideIcon("dollar-sign", __iconNode$1);
const __iconNode = [
  [
    "path",
    {
      d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
      key: "wmoenq"
    }
  ],
  ["path", { d: "M12 9v4", key: "juzpu7" }],
  ["path", { d: "M12 17h.01", key: "p32p05" }]
];
const TriangleAlert = createLucideIcon("triangle-alert", __iconNode);
function Dashboard() {
  const [tick, setTick] = reactExports.useState(0);
  reactExports.useEffect(() => {
    const f = () => setTick((t) => t + 1);
    window.addEventListener("cafe:storage", f);
    return () => window.removeEventListener("cafe:storage", f);
  }, []);
  const settings = db.settings.get();
  const orders = db.orders.list();
  const today = (/* @__PURE__ */ new Date()).toDateString();
  const todayOrders = orders.filter((o) => new Date(o.createdAt).toDateString() === today);
  const revenue = todayOrders.reduce((s, o) => s + o.total, 0);
  const inventory = db.inventory.list();
  const lowStock = inventory.filter((i) => i.stock <= i.lowStockThreshold);
  const stats = [{
    label: "Today's revenue",
    value: `${settings.currency}${revenue.toFixed(2)}`,
    icon: DollarSign,
    accent: true
  }, {
    label: "Orders today",
    value: todayOrders.length,
    icon: ShoppingCart
  }, {
    label: "Inventory items",
    value: inventory.length,
    icon: Boxes
  }, {
    label: "Low stock",
    value: lowStock.length,
    icon: TriangleAlert
  }];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-8", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: (/* @__PURE__ */ new Date()).toLocaleDateString(void 0, {
        weekday: "long",
        month: "long",
        day: "numeric"
      }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-4xl mt-1", children: settings.cafeName })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-4", children: stats.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: `p-5 ${s.accent ? "text-primary-foreground" : ""}`, style: s.accent ? {
      background: "var(--gradient-warm)"
    } : void 0, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between mb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(s.icon, { className: "h-5 w-5 opacity-80" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl md:text-3xl font-display", children: s.value }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: `text-xs mt-1 ${s.accent ? "opacity-90" : "text-muted-foreground"}`, children: s.label })
    ] }, s.label)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid lg:grid-cols-3 gap-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-6 lg:col-span-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-xl", children: "Recent orders" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/pos", className: "text-sm text-primary inline-flex items-center gap-1 hover:underline", children: [
            "New order ",
            /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowUpRight, { className: "h-3 w-3" })
          ] })
        ] }),
        orders.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground py-8 text-center", children: "No orders yet. Head to POS to ring up your first sale." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "divide-y divide-border", children: orders.slice(-6).reverse().map((o) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "py-3 flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium", children: o.lines.map((l) => `${l.quantity}× ${l.name}`).join(", ") || "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
              new Date(o.createdAt).toLocaleString(),
              " • ",
              o.cashierName
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-display text-lg", children: [
            settings.currency,
            o.total.toFixed(2)
          ] })
        ] }, o.id)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-xl mb-4", children: "Low stock" }),
        lowStock.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Everything is well stocked." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-3", children: lowStock.map((i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-center justify-between text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: i.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-destructive font-medium", children: [
            i.stock,
            " ",
            i.unit
          ] })
        ] }, i.id)) })
      ] })
    ] })
  ] }, tick);
}
export {
  Dashboard as component
};
