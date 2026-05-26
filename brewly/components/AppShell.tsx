import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import type { Role } from "@/lib/storage";
import { Coffee, LayoutDashboard, ShoppingCart, BookOpen, Boxes, Users, BarChart3, Settings as SettingsIcon, LogOut, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useEffect } from "react";

const ALL_NAV: { to: string; label: string; icon: typeof LayoutDashboard; roles: Role[] }[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "manager", "cashier", "waiter"] },
  { to: "/pos", label: "POS", icon: ShoppingCart, roles: ["admin", "manager", "cashier", "waiter"] },
  { to: "/menu", label: "Menu", icon: BookOpen, roles: ["admin", "manager"] },
  { to: "/inventory", label: "Inventory", icon: Boxes, roles: ["admin", "manager"] },
  { to: "/staff", label: "Staff", icon: Users, roles: ["admin"] },
  { to: "/reports", label: "Reports", icon: BarChart3, roles: ["admin", "manager"] },
  { to: "/licenses", label: "Licenses", icon: KeyRound, roles: ["admin"] },
  { to: "/settings", label: "Settings", icon: SettingsIcon, roles: ["admin"] },
];

export default function AppShell() {
  const { user, logout, loading, licenseActive, licenseExpiresAt } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [user, loading, navigate]);

  if (loading || !user) return null;

  if (user.role === "admin" && !licenseActive) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="max-w-md text-center space-y-4">
          <h1 className="font-display text-3xl">Your pass has expired</h1>
          <p className="text-sm text-muted-foreground">
            Your 1-year license ended{licenseExpiresAt ? ` on ${new Date(licenseExpiresAt).toLocaleDateString()}` : ""}.
            Please buy a new pass from the app owner and contact them to receive a new code.
          </p>
          <Button onClick={() => { logout(); navigate({ to: "/login" }); }}>Sign out</Button>
        </div>
      </div>
    );
  }

  const nav = ALL_NAV.filter(n => n.roles.includes(user.role));

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden md:flex w-64 flex-col bg-sidebar text-sidebar-foreground">
        <div className="px-6 py-6 flex items-center gap-3 border-b border-sidebar-border">
          <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: "var(--gradient-warm)" }}>
            <Coffee className="h-5 w-5 text-sidebar-primary-foreground" />
          </div>
          <div>
            <p className="font-display text-lg leading-none">Brewly</p>
            <p className="text-xs text-sidebar-foreground/70 mt-1">Cafe Manager</p>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link key={to} to={to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  active ? "bg-sidebar-primary text-sidebar-primary-foreground" : "hover:bg-sidebar-accent"
                }`}>
                <Icon className="h-4 w-4" />{label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <div className="px-3 py-2 text-sm">
            <p className="font-medium truncate">{user.fullName}</p>
            <p className="text-xs text-sidebar-foreground/70 capitalize">{user.role}</p>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" className="flex-1 justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground" onClick={() => { logout(); navigate({ to: "/login" }); }}>
              <LogOut className="h-4 w-4 mr-2" />Sign out
            </Button>
            <ThemeToggle className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground" />
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 bg-sidebar text-sidebar-foreground px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Coffee className="h-5 w-5" /><span className="font-display">Brewly</span>
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle className="text-sidebar-foreground" />
          <Button variant="ghost" size="sm" className="text-sidebar-foreground" onClick={() => { logout(); navigate({ to: "/login" }); }}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <main className="flex-1 md:pb-0 pb-20 pt-14 md:pt-0">
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-sidebar text-sidebar-foreground border-t border-sidebar-border grid grid-cols-5">
        {nav.slice(0, 5).map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to;
          return (
            <Link key={to} to={to} className={`flex flex-col items-center py-2 text-[10px] ${active ? "text-sidebar-primary" : ""}`}>
              <Icon className="h-5 w-5 mb-1" />{label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
