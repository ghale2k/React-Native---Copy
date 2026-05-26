import { r as reactExports, j as jsxRuntimeExports } from "./server-D_PWuA0Q.js";
import { d as db, t as toast, b as uid } from "./router-C9JkuHX-.js";
import { B as Button } from "./button-BYkWoQNs.js";
import { C as Card } from "./card-COu7apNo.js";
import { I as Input } from "./input-DgElnDU0.js";
import { L as Label } from "./label-Bnlh9nGE.js";
import { P as Plus } from "./plus-BOMyA-8V.js";
import { T as Trash2 } from "./trash-2-DNWtmNZy.js";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
import "./createLucideIcon-jmvEnGxy.js";
function InventoryPage() {
  const [items, setItems] = reactExports.useState(() => db.inventory.list());
  const [draft, setDraft] = reactExports.useState({
    name: "",
    unit: "pcs",
    stock: "",
    lowStockThreshold: "",
    costPerUnit: "",
    supplier: ""
  });
  const persist = (next) => {
    setItems(next);
    db.inventory.save(next);
  };
  const add = () => {
    if (!draft.name) return toast.error("Name required");
    persist([...items, {
      id: uid("i"),
      name: draft.name.trim(),
      unit: draft.unit,
      stock: parseFloat(draft.stock) || 0,
      lowStockThreshold: parseFloat(draft.lowStockThreshold) || 0,
      costPerUnit: parseFloat(draft.costPerUnit) || 0,
      supplier: draft.supplier || void 0
    }]);
    setDraft({
      name: "",
      unit: "pcs",
      stock: "",
      lowStockThreshold: "",
      costPerUnit: "",
      supplier: ""
    });
    toast.success("Item added");
  };
  const updateStock = (id, stock) => persist(items.map((i) => i.id === id ? {
    ...i,
    stock
  } : i));
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-3xl", children: "Inventory" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-lg mb-4", children: "Add stock item" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid sm:grid-cols-3 lg:grid-cols-6 gap-3 items-end", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Name" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: draft.name, onChange: (e) => setDraft({
            ...draft,
            name: e.target.value
          }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Unit" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: draft.unit, onChange: (e) => setDraft({
            ...draft,
            unit: e.target.value
          }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Stock" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", value: draft.stock, onChange: (e) => setDraft({
            ...draft,
            stock: e.target.value
          }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Low @" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", value: draft.lowStockThreshold, onChange: (e) => setDraft({
            ...draft,
            lowStockThreshold: e.target.value
          }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Cost/unit" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", step: "0.01", value: draft.costPerUnit, onChange: (e) => setDraft({
            ...draft,
            costPerUnit: e.target.value
          }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: add, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4 mr-1" }),
          "Add"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "p-5", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "text-left text-muted-foreground", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-2", children: "Item" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "Unit" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "Stock" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "Low at" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "Cost" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", {})
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("tbody", { children: [
        items.map((i) => {
          const low = i.stock <= i.lowStockThreshold;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-t border-border", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "py-3 font-medium", children: [
              i.name,
              low && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-2 text-xs text-destructive", children: "low" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: i.unit }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { className: "w-24", type: "number", value: i.stock, onChange: (e) => updateStock(i.id, parseFloat(e.target.value) || 0) }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: i.lowStockThreshold }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: i.costPerUnit.toFixed(2) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", className: "text-destructive", onClick: () => persist(items.filter((x) => x.id !== i.id)), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-4 w-4" }) }) })
          ] }, i.id);
        }),
        items.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 6, className: "text-center py-6 text-muted-foreground", children: "No inventory yet." }) })
      ] })
    ] }) }) })
  ] });
}
export {
  InventoryPage as component
};
