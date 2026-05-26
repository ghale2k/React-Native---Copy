import { r as reactExports, j as jsxRuntimeExports } from "./server-D_PWuA0Q.js";
import { u as useAuth, d as db, t as toast, b as uid } from "./router-C9JkuHX-.js";
import { B as Button } from "./button-BYkWoQNs.js";
import { C as Card } from "./card-COu7apNo.js";
import { I as Input } from "./input-DgElnDU0.js";
import { S as ShoppingCart } from "./shopping-cart-CpRSKh7C.js";
import { c as createLucideIcon } from "./createLucideIcon-jmvEnGxy.js";
import { P as Plus } from "./plus-BOMyA-8V.js";
import { T as Trash2 } from "./trash-2-DNWtmNZy.js";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
const __iconNode = [["path", { d: "M5 12h14", key: "1ays0h" }]];
const Minus = createLucideIcon("minus", __iconNode);
function POSPage() {
  const {
    user
  } = useAuth();
  const [menu] = reactExports.useState(() => db.menu.list().filter((m) => m.available));
  const [cart, setCart] = reactExports.useState([]);
  const [table, setTable] = reactExports.useState("");
  const [activeCat, setActiveCat] = reactExports.useState("All");
  const settings = db.settings.get();
  const categories = reactExports.useMemo(() => ["All", ...Array.from(new Set(menu.map((m) => m.category)))], [menu]);
  const visible = activeCat === "All" ? menu : menu.filter((m) => m.category === activeCat);
  const add = (m) => setCart((c) => {
    const existing = c.find((l) => l.menuItemId === m.id);
    if (existing) return c.map((l) => l.menuItemId === m.id ? {
      ...l,
      quantity: l.quantity + 1
    } : l);
    return [...c, {
      menuItemId: m.id,
      name: m.name,
      price: m.price,
      quantity: 1
    }];
  });
  const change = (id, delta) => setCart((c) => c.flatMap((l) => l.menuItemId === id ? l.quantity + delta <= 0 ? [] : [{
    ...l,
    quantity: l.quantity + delta
  }] : [l]));
  const remove = (id) => setCart((c) => c.filter((l) => l.menuItemId !== id));
  const subtotal = cart.reduce((s, l) => s + l.price * l.quantity, 0);
  const tax = subtotal * (settings.taxRate / 100);
  const total = subtotal + tax;
  const checkout = (paymentMethod) => {
    if (cart.length === 0) return toast.error("Cart is empty");
    const orders = db.orders.list();
    orders.push({
      id: uid("o"),
      table: table || void 0,
      lines: cart,
      subtotal,
      tax,
      total,
      paymentMethod,
      cashierId: user.id,
      cashierName: user.fullName,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    db.orders.save(orders);
    setCart([]);
    setTable("");
    toast.success(`Order completed • ${settings.currency}${total.toFixed(2)}`);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid lg:grid-cols-[1fr_380px] gap-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-3xl mb-4", children: "Point of Sale" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-2 overflow-x-auto pb-2 mb-4", children: categories.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => setActiveCat(c), className: `px-4 py-2 rounded-full text-sm whitespace-nowrap transition ${activeCat === c ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`, children: c }, c)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3", children: [
        visible.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { onClick: () => add(m), className: "text-left p-4 rounded-xl bg-card border border-border hover:border-primary hover:shadow-[var(--shadow-cozy)] transition", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: m.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mb-2", children: m.category }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-display text-lg text-primary", children: [
            settings.currency,
            m.price.toFixed(2)
          ] })
        ] }, m.id)),
        visible.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground col-span-full py-8 text-center", children: "No items. Add some in Menu." })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-5 h-fit lg:sticky lg:top-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mb-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(ShoppingCart, { className: "h-5 w-5" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-xl", children: "Order" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { placeholder: "Table / Customer (optional)", value: table, onChange: (e) => setTable(e.target.value), className: "mb-4" }),
      cart.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground text-center py-6", children: "Tap items to add them." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-2 max-h-72 overflow-auto", children: cart.map((l) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-center gap-2 text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: l.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
            settings.currency,
            l.price.toFixed(2)
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "icon", variant: "outline", className: "h-7 w-7", onClick: () => change(l.menuItemId, -1), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Minus, { className: "h-3 w-3" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-6 text-center", children: l.quantity }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "icon", variant: "outline", className: "h-7 w-7", onClick: () => change(l.menuItemId, 1), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-3 w-3" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "icon", variant: "ghost", className: "h-7 w-7 text-destructive", onClick: () => remove(l.menuItemId), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-3 w-3" }) })
        ] })
      ] }, l.menuItemId)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-t border-border mt-4 pt-4 space-y-1 text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground", children: "Subtotal" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            settings.currency,
            subtotal.toFixed(2)
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-muted-foreground", children: [
            "Tax (",
            settings.taxRate,
            "%)"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            settings.currency,
            tax.toFixed(2)
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between font-display text-xl pt-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Total" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            settings.currency,
            total.toFixed(2)
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2 mt-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => checkout("cash"), children: "Cash" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: () => checkout("card"), children: "Card" })
      ] })
    ] })
  ] });
}
export {
  POSPage as component
};
