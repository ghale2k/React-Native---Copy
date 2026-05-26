import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Coffee, KeyRound, LogOut } from "lucide-react";
import { toast } from "sonner";

export function LicenseExpired() {
  const { user, redeemCode, logout } = useAuth();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const expired = user?.licenseExpiresAt ? new Date(user.licenseExpiresAt) : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await redeemCode(code);
      toast.success("Pass activated — welcome back!");
    } catch (err) { toast.error((err as Error).message); }
    finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <Card className="w-full max-w-md p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-12 w-12 rounded-2xl flex items-center justify-center" style={{ background: "var(--gradient-warm)" }}>
            <Coffee className="h-6 w-6 text-sidebar-primary-foreground" />
          </div>
          <div>
            <p className="font-display text-xl leading-none">Brewly</p>
            <p className="text-xs text-muted-foreground mt-1">Activation required</p>
          </div>
        </div>

        <h1 className="font-display text-2xl mb-2">
          {user?.licenseExpiresAt ? "Your pass has expired" : "No active pass"}
        </h1>
        <p className="text-sm text-muted-foreground mb-6">
          {expired
            ? `Your 1-year pass expired on ${expired.toLocaleDateString()}. Enter a new activation code to continue.`
            : "This admin account doesn't have an active 1-year pass. Enter your activation code to continue."}
        </p>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="code">Activation code</Label>
            <Input id="code" required value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              placeholder="XXXX-XXXX-XXXX" autoComplete="off" />
          </div>
          <Button type="submit" variant="premium" disabled={busy} className="w-full">
            <KeyRound className="h-4 w-4 mr-2" />{busy ? "Activating…" : "Activate pass"}
          </Button>
        </form>

        <button onClick={() => logout()}
          className="mt-6 text-xs text-muted-foreground inline-flex items-center hover:text-foreground">
          <LogOut className="h-3 w-3 mr-1" />Sign out
        </button>
      </Card>
    </div>
  );
}
