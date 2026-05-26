import { r as reactExports, j as jsxRuntimeExports } from "./server-D_PWuA0Q.js";
import { d as db, t as toast } from "./router-C9JkuHX-.js";
import { B as Button } from "./button-BYkWoQNs.js";
import { C as Card } from "./card-COu7apNo.js";
import { I as Input } from "./input-DgElnDU0.js";
import { L as Label } from "./label-Bnlh9nGE.js";
import { S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem } from "./select-DCjvnSyi.js";
import { F as FileSpreadsheet, a as exportBackupBrewly, e as exportRangeToExcel, i as importBackupBrewly } from "./excel-DT3-H2mB.js";
import { c as createLucideIcon } from "./createLucideIcon-jmvEnGxy.js";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
import "./index-CVFOLG_W.js";
import "./index-DnkVL8n_.js";
import "./index-DD-7xwET.js";
const __iconNode$2 = [
  ["path", { d: "M12 15V3", key: "m9g1x1" }],
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }]
];
const Download = createLucideIcon("download", __iconNode$2);
const __iconNode$1 = [
  [
    "path",
    {
      d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
      key: "1c8476"
    }
  ],
  ["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7", key: "1ydtos" }],
  ["path", { d: "M7 3v4a1 1 0 0 0 1 1h7", key: "t51u73" }]
];
const Save = createLucideIcon("save", __iconNode$1);
const __iconNode = [
  ["path", { d: "M12 3v12", key: "1x0j5s" }],
  ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
];
const Upload = createLucideIcon("upload", __iconNode);
function SettingsPage() {
  const [s, setS] = reactExports.useState(() => db.settings.get());
  const [preset, setPreset] = reactExports.useState("month");
  const [from, setFrom] = reactExports.useState("");
  const [to, setTo] = reactExports.useState("");
  const fileRef = reactExports.useRef(null);
  const save = () => {
    db.settings.set(s);
    toast.success("Settings saved");
  };
  const onImport = async (file) => {
    try {
      await importBackupBrewly(file);
      toast.success("Backup restored. Reloading…");
      setTimeout(() => window.location.reload(), 600);
    } catch (e) {
      toast.error(e.message);
    }
  };
  const doExport = () => {
    try {
      exportRangeToExcel(preset, from, to);
      toast.success("Excel exported");
    } catch (e) {
      toast.error(e.message);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6 max-w-3xl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-3xl", children: "Settings" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-6 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-xl", children: "Cafe details" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid sm:grid-cols-3 gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Cafe name" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: s.cafeName, onChange: (e) => setS({
            ...s,
            cafeName: e.target.value
          }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Currency" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: s.currency, onChange: (e) => setS({
            ...s,
            currency: e.target.value
          }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Tax rate (%)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "number", step: "0.1", value: s.taxRate, onChange: (e) => setS({
            ...s,
            taxRate: parseFloat(e.target.value) || 0
          }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "premium", onClick: save, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Save, { className: "h-4 w-4 mr-2" }),
        "Save changes"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-6 space-y-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-xl", children: "Export data" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground mt-1", children: "Pick a time range and download an Excel report." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid sm:grid-cols-4 gap-3 items-end", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2", children: [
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
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "premium", onClick: doExport, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(FileSpreadsheet, { className: "h-4 w-4 mr-2" }),
        "Export to Excel (.xlsx)"
      ] }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-6 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-xl", children: "Backup & transfer" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Download a Brewly-only backup file (.brewly) you can restore on another device. This format is unique to this app." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: () => exportBackupBrewly(), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "h-4 w-4 mr-2" }),
          "Download backup (.brewly)"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "premium", onClick: () => fileRef.current?.click(), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "h-4 w-4 mr-2" }),
          "Restore backup"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { ref: fileRef, type: "file", accept: ".brewly", hidden: true, onChange: (e) => {
          const f = e.target.files?.[0];
          if (f) onImport(f);
        } })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-xl mb-2", children: "About" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "All data is stored locally on this device. Each device has its own users, menu, inventory and orders. Use the backup file to move everything to another device." })
    ] })
  ] });
}
export {
  SettingsPage as component
};
