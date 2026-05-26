import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Coffee } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const { user, loginEmail, signupEmail, loginGoogle, configured } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", fullName: "", licenseCode: "" });
  const [requestOpen, setRequestOpen] = useState(false);
  const [reqForm, setReqForm] = useState({ name: "", email: "", phone: "", plan: "1 year", note: "" });
  const businessEmail = (import.meta.env.VITE_BUSINESS_EMAIL as string | undefined) ?? "";

  const submitRequest = (e: FormEvent) => {
    e.preventDefault();
    if (!businessEmail) {
      toast.error("Business email is not configured. Set VITE_BUSINESS_EMAIL in .env.");
      return;
    }
    if (!reqForm.name.trim() || !reqForm.email.trim()) {
      toast.error("Please enter your name and email");
      return;
    }
    const subject = encodeURIComponent(`Brewly license request — ${reqForm.name}`);
    const body = encodeURIComponent(
`Hi,

I'd like to buy a Brewly license.

Name:  ${reqForm.name}
Email: ${reqForm.email}
Phone: ${reqForm.phone}
Plan:  ${reqForm.plan}

Notes / payment reference:
${reqForm.note}

Please send me my license code once payment is confirmed.
Thanks!`
    );
    window.location.href = `mailto:${businessEmail}?subject=${subject}&body=${body}`;
    setRequestOpen(false);
    toast.success("Opening your email app…");
  };

  useEffect(() => { if (user) navigate({ to: "/" }); }, [user, navigate]);

  const handle = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        if (form.password.length < 6) throw new Error("Password must be at least 6 characters");
        if (!form.licenseCode.trim()) throw new Error("License code is required to create an admin account");
        await signupEmail({ email: form.email, password: form.password, fullName: form.fullName || form.email, licenseCode: form.licenseCode });
        toast.success("Account created");
      } else {
        await loginEmail(form.email, form.password);
        toast.success("Welcome back");
      }
    } catch (err) { toast.error((err as Error).message); }
    finally { setBusy(false); }
  };

  const handleGoogle = async () => {
    setBusy(true);
    try {
      // If we're in signup mode, stash the code so the auth provider can redeem it
      // when it creates the very first admin profile.
      if (mode === "signup") {
        if (!form.licenseCode.trim()) throw new Error("Enter your license code first");
        sessionStorage.setItem("pendingLicense", form.licenseCode.trim().toUpperCase());
      }
      await loginGoogle();
      toast.success("Signed in");
    }
    catch (err) { toast.error((err as Error).message); }
    finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="hidden lg:flex flex-col justify-between p-12 text-sidebar-foreground" style={{ background: "var(--gradient-warm)" }}>
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center">
            <Coffee className="h-6 w-6" />
          </div>
          <span className="font-display text-2xl">Brewly</span>
        </div>
        <div>
          <h1 className="font-display text-5xl leading-tight mb-4">Run your cafe with calm.</h1>
          <p className="text-lg opacity-90 max-w-md">Shared POS, menu, inventory, staff and reports. Real-time across all your devices.</p>
        </div>
        <p className="text-sm opacity-75">Google sign-in • Real-time sync • Excel export</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <Card className="w-full max-w-md p-8 shadow-[var(--shadow-cozy)] relative">
          <div className="absolute top-3 right-3"><ThemeToggle /></div>
          <div className="lg:hidden flex items-center gap-2 mb-6">
            <Coffee className="h-6 w-6 text-primary" />
            <span className="font-display text-xl">Brewly</span>
          </div>
          <h2 className="font-display text-3xl mb-1">{mode === "login" ? "Welcome back" : "Create admin account"}</h2>
          <p className="text-sm text-muted-foreground mb-6">
            {mode === "login" ? "Sign in to continue." : "First account becomes the cafe admin."}
          </p>

          {!configured && (
            <div className="mb-4 p-3 rounded-md bg-destructive/10 text-destructive text-xs">
              Firebase isn't configured. Add your Firebase keys to <code>.env</code> (see <code>README.md</code>) and restart <code>bun dev</code>.
            </div>
          )}

          <Button type="button" variant="outline" className="w-full mb-4" disabled={busy || !configured} onClick={handleGoogle}>
            <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Continue with Google
          </Button>

          <div className="relative my-4 text-center text-xs text-muted-foreground"><span className="bg-card px-2 relative z-10">or email</span><div className="absolute inset-x-0 top-1/2 h-px bg-border" /></div>

          <form onSubmit={handle} className="space-y-4">
            {mode === "signup" && (
              <div>
                <Label htmlFor="fullName">Full name</Label>
                <Input id="fullName" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} placeholder="Jane Barista" />
              </div>
            )}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} autoComplete="email" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} autoComplete={mode === "login" ? "current-password" : "new-password"} />
            </div>
            {mode === "signup" && (
              <div>
                <Label htmlFor="licenseCode">License code</Label>
                <Input
                  id="licenseCode"
                  required
                  value={form.licenseCode}
                  onChange={e => setForm({ ...form, licenseCode: e.target.value.toUpperCase() })}
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  autoComplete="off"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Buy a 1-year pass from the app owner. They'll send you a code that activates your account.
                </p>
              </div>
            )}
            <Button type="submit" disabled={busy || !configured} className="w-full">{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</Button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-6">
            {mode === "login" ? "First time? " : "Already have an account? "}
            <button type="button" className="underline" onClick={() => setMode(mode === "login" ? "signup" : "login")}>
              {mode === "login" ? "Create admin account" : "Sign in"}
            </button>
          </p>
          <p className="text-xs text-muted-foreground text-center mt-2">
            Staff accounts are created by the admin from the Staff page.
          </p>
          <p className="text-xs text-muted-foreground text-center mt-3">
            Don't have a license yet?{" "}
            <button type="button" className="underline" onClick={() => setRequestOpen(true)}>
              Request a license
            </button>
          </p>
        </Card>
      </div>

      <Dialog open={requestOpen} onOpenChange={setRequestOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request a license</DialogTitle>
            <DialogDescription>
              Send your details to the Brewly team. They'll reply with payment instructions and your license code.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitRequest} className="space-y-3">
            <div>
              <Label htmlFor="rname">Your name</Label>
              <Input id="rname" required value={reqForm.name} onChange={e => setReqForm({ ...reqForm, name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="remail">Your email</Label>
              <Input id="remail" type="email" required value={reqForm.email} onChange={e => setReqForm({ ...reqForm, email: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="rphone">Phone (optional)</Label>
              <Input id="rphone" value={reqForm.phone} onChange={e => setReqForm({ ...reqForm, phone: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="rplan">Subscription</Label>
              <select
                id="rplan"
                value={reqForm.plan}
                onChange={e => setReqForm({ ...reqForm, plan: e.target.value })}
                className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
              >
                <option>1 month</option>
                <option>1 year</option>
              </select>
            </div>
            <div>
              <Label htmlFor="rnote">Notes / payment reference</Label>
              <Textarea id="rnote" rows={3} value={reqForm.note} onChange={e => setReqForm({ ...reqForm, note: e.target.value })} placeholder="e.g. UPI ref 1234, or 'I'll pay after I hear back'" />
            </div>
            <DialogFooter>
              <Button type="submit" className="w-full">Send request</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
