import { r as reactExports, j as jsxRuntimeExports } from "./server-D_PWuA0Q.js";
import { u as useAuth, a as useNavigate } from "./router-C9JkuHX-.js";
import { C as Card } from "./card-COu7apNo.js";
import { K as KeyRound } from "./key-round-B4ecYgSq.js";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
import "./createLucideIcon-jmvEnGxy.js";
function LicensesPage() {
  const {
    user
  } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";
  reactExports.useEffect(() => {
    if (user && !isAdmin) navigate({
      to: "/"
    });
  }, [user, isAdmin, navigate]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 max-w-3xl mx-auto space-y-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-3xl", children: "License Codes" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "How to issue codes to paying customers." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "p-6 space-y-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-display text-xl flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(KeyRound, { className: "h-5 w-5" }),
        "Use the offline generator"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm", children: [
        "Open ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("code", { children: "code-generator.html" }),
        " on your own computer (double-click the file). Type your ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "license secret" }),
        " (the same value you put in the app's",
        /* @__PURE__ */ jsxRuntimeExports.jsx("code", { children: " VITE_LICENSE_SECRET" }),
        " env var), choose a duration (default 365 days), and click ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Generate" }),
        ". Email the resulting code to your customer."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "The code carries its own expiry. The app verifies it offline using the same secret — no internet, no Firebase, no admin sign-in required to generate codes." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
        "Keep your secret private. Anyone with it can generate valid codes. To invalidate all old codes at once, change ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("code", { children: "VITE_LICENSE_SECRET" }),
        " and rebuild the app."
      ] })
    ] })
  ] });
}
export {
  LicensesPage as component
};
