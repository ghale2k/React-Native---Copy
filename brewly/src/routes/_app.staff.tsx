import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { type Role, type User } from "@/lib/storage";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, UserPlus, Copy } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/staff")({ component: StaffPage });

const ROLES: Role[] = ["admin", "manager", "cashier", "waiter"];

function StaffPage() {
  const { user: me, createStaff, removeStaff, listStaff } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [draft, setDraft] = useState<{ fullName: string; email: string; role: Role }>({
    fullName: "", email: "", role: "cashier",
  });
  const [busy, setBusy] = useState(false);
  const [lastInvite, setLastInvite] = useState<{ email: string; tempPassword: string } | null>(null);

  const isAdmin = me?.role === "admin";

  useEffect(() => { if (me && !isAdmin) navigate({ to: "/" }); }, [me, isAdmin, navigate]);
  useEffect(() => { listStaff().then(setUsers).catch(() => {}); }, [listStaff]);

  const refresh = async () => setUsers(await listStaff());

  const handleCreate = async () => {
    if (!draft.email.trim()) return toast.error("Email required");
    setBusy(true);
    try {
      const u = await createStaff({ email: draft.email, fullName: draft.fullName || draft.email, role: draft.role });
      setLastInvite({ email: u.username, tempPassword: u.tempPassword });
      setDraft({ fullName: "", email: "", role: "cashier" });
      await refresh();
      toast.success(`${u.fullName} added — share their temp password`);
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  };

  const handleRemove = async (uid: string) => {
    await removeStaff(uid);
    await refresh();
    toast.success("Removed (disable Firebase Auth user from Firebase console to fully revoke)");
  };

  if (!isAdmin) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Staff</h1>
        <p className="text-sm text-muted-foreground mt-1">Only admins can create staff accounts. Each staff member gets a Firebase Auth account they share across devices.</p>
      </div>

      <Card className="p-5 space-y-4">
        <h2 className="font-display text-lg">Invite staff</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div><Label>Full name</Label><Input value={draft.fullName} onChange={e => setDraft({ ...draft, fullName: e.target.value })} placeholder="Jane Barista" /></div>
          <div><Label>Gmail / email</Label><Input type="email" value={draft.email} onChange={e => setDraft({ ...draft, email: e.target.value })} placeholder="jane@example.com" /></div>
          <div>
            <Label>Role</Label>
            <Select value={draft.role} onValueChange={(v: Role) => setDraft({ ...draft, role: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{ROLES.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <Button onClick={handleCreate} disabled={busy}><UserPlus className="h-4 w-4 mr-1" />{busy ? "Creating…" : "Create"}</Button>
        </div>
        {lastInvite && (
          <div className="rounded-md border border-primary/30 bg-primary/5 p-4 text-sm">
            <p className="font-medium mb-1">Share these credentials with {lastInvite.email}:</p>
            <p>Email: <code className="bg-background px-1.5 py-0.5 rounded">{lastInvite.email}</code></p>
            <p className="flex items-center gap-2 mt-1">
              Temp password: <code className="bg-background px-1.5 py-0.5 rounded">{lastInvite.tempPassword}</code>
              <button onClick={() => { navigator.clipboard.writeText(lastInvite.tempPassword); toast.success("Copied"); }}>
                <Copy className="h-3.5 w-3.5" />
              </button>
            </p>
            <p className="text-xs text-muted-foreground mt-2">Ask them to change it after first login. (Auto-emailing requires deploying a Cloud Function — see README.)</p>
          </div>
        )}
      </Card>

      <Card className="p-5">
        <h2 className="font-display text-lg mb-4">All staff ({users.length})</h2>
        <ul className="divide-y divide-border">
          {users.map(u => (
            <li key={u.id} className="py-3 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-display">
                {u.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="font-medium">{u.fullName} {u.id === me?.id && <span className="text-xs text-muted-foreground">(you)</span>}</p>
                <p className="text-xs text-muted-foreground">{u.username} • joined {new Date(u.createdAt).toLocaleDateString()}</p>
              </div>
              <span className="text-sm capitalize px-3 py-1 rounded-full bg-secondary">{u.role}</span>
              {u.id !== me?.id && (
                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleRemove(u.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
