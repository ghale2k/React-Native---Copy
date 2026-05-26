import { r as reactExports, j as jsxRuntimeExports } from "./server-D_PWuA0Q.js";
import { u as useAuth, a as useNavigate, t as toast } from "./router-C9JkuHX-.js";
import { B as Button } from "./button-BYkWoQNs.js";
import { C as Card } from "./card-COu7apNo.js";
import { I as Input } from "./input-DgElnDU0.js";
import { L as Label } from "./label-Bnlh9nGE.js";
import { S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem } from "./select-DCjvnSyi.js";
import { c as createLucideIcon } from "./createLucideIcon-jmvEnGxy.js";
import { T as Trash2 } from "./trash-2-DNWtmNZy.js";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
import "./index-CVFOLG_W.js";
import "./index-DnkVL8n_.js";
import "./index-DD-7xwET.js";
const __iconNode$1 = [
  ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
  ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
];
const Copy = createLucideIcon("copy", __iconNode$1);
const __iconNode = [
  ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
  ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
  ["line", { x1: "19", x2: "19", y1: "8", y2: "14", key: "1bvyxn" }],
  ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
];
const UserPlus = createLucideIcon("user-plus", __iconNode);
const ROLES = ["admin", "manager", "cashier", "waiter"];
function StaffPage() {
  const {
    user: me,
    createStaff,
    removeStaff,
    listStaff
  } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = reactExports.useState([]);
  const [draft, setDraft] = reactExports.useState({
    fullName: "",
    email: "",
    role: "cashier"
  });
  const [busy, setBusy] = reactExports.useState(false);
  const [lastInvite, setLastInvite] = reactExports.useState(null);
  const isAdmin = me?.role === "admin";
  reactExports.useEffect(() => {
    if (me && !isAdmin) navigate({
      to: "/"
    });
  }, [me, isAdmin, navigate]);
  reactExports.useEffect(() => {
    listStaff().then(setUsers).catch(() => {
    });
  }, [listStaff]);
  const refresh = async () => setUsers(await listStaff());
  const handleCreate = async () => {
    if (!draft.email.trim()) return toast.error("Email required");
    setBusy(true);
    try {
      const u = await createStaff({
        email: draft.email,
        fullName: draft.fullName || draft.email,
        role: draft.role
      });
      setLastInvite({
        email: u.username,
        tempPassword: u.tempPassword
      });
      setDraft({
        fullName: "",
        email: "",
        role: "cashier"
      });
      await refresh();
      toast.success(`${u.fullName} added — share their temp password`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };
  const handleRemove = async (uid) => {
    await removeStaff(uid);
    await refresh();
    toast.success("Removed (disable Firebase Auth user from Firebase console to fully revoke)");
  };
  if (!isAdmin) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-3xl", children: "Staff" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground mt-1", children: "Only admins can create staff accounts. Each staff member gets a Firebase Auth account they share across devices." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-5 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-lg", children: "Invite staff" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Full name" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: draft.fullName, onChange: (e) => setDraft({
            ...draft,
            fullName: e.target.value
          }), placeholder: "Jane Barista" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Gmail / email" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "email", value: draft.email, onChange: (e) => setDraft({
            ...draft,
            email: e.target.value
          }), placeholder: "jane@example.com" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Role" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: draft.role, onValueChange: (v) => setDraft({
            ...draft,
            role: v
          }), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: ROLES.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: r, children: r }, r)) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: handleCreate, disabled: busy, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(UserPlus, { className: "h-4 w-4 mr-1" }),
          busy ? "Creating…" : "Create"
        ] })
      ] }),
      lastInvite && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-md border border-primary/30 bg-primary/5 p-4 text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-medium mb-1", children: [
          "Share these credentials with ",
          lastInvite.email,
          ":"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
          "Email: ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("code", { className: "bg-background px-1.5 py-0.5 rounded", children: lastInvite.email })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex items-center gap-2 mt-1", children: [
          "Temp password: ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("code", { className: "bg-background px-1.5 py-0.5 rounded", children: lastInvite.tempPassword }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => {
            navigator.clipboard.writeText(lastInvite.tempPassword);
            toast.success("Copied");
          }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "h-3.5 w-3.5" }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-2", children: "Ask them to change it after first login. (Auto-emailing requires deploying a Cloud Function — see README.)" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-display text-lg mb-4", children: [
        "All staff (",
        users.length,
        ")"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "divide-y divide-border", children: users.map((u) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "py-3 flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-10 w-10 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-display", children: u.fullName.charAt(0).toUpperCase() }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-medium", children: [
            u.fullName,
            " ",
            u.id === me?.id && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "(you)" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
            u.username,
            " • joined ",
            new Date(u.createdAt).toLocaleDateString()
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm capitalize px-3 py-1 rounded-full bg-secondary", children: u.role }),
        u.id !== me?.id && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", className: "text-destructive", onClick: () => handleRemove(u.id), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-4 w-4" }) })
      ] }, u.id)) })
    ] })
  ] });
}
export {
  StaffPage as component
};
