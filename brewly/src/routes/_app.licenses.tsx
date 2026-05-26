import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { createLicense, deleteLicense, listLicenses, type LicenseRecord } from "@/lib/license";
import { Copy, KeyRound, Loader2, Trash2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/licenses")({ component: LicensesPage });

const DURATION_PRESETS: { label: string; days: number }[] = [
  { label: "1 week", days: 7 },
  { label: "1 month", days: 30 },
  { label: "3 months", days: 90 },
  { label: "6 months", days: 182 },
  { label: "1 year", days: 365 },
  { label: "2 years", days: 730 },
];

function LicensesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [preset, setPreset] = useState("365");
  const [customDays, setCustomDays] = useState(365);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<LicenseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastCode, setLastCode] = useState<string | null>(null);

  useEffect(() => {
    if (user && user.role !== "admin") navigate({ to: "/" });
  }, [user, navigate]);

  const refresh = async () => {
    setLoading(true);
    try { setItems(await listLicenses()); }
    catch (e) { toast.error((e as Error).message); }
    finally { setLoading(false); }
  };

  useEffect(() => { refresh(); }, []);

  const days = preset === "custom" ? customDays : parseInt(preset, 10);

  const generate = async () => {
    setBusy(true);
    try {
      const rec = await createLicense(days, { note });
      setLastCode(rec.code);
      await navigator.clipboard.writeText(rec.code).catch(() => {});
      toast.success(`Code ${rec.code} created & copied`);
      setNote("");
      refresh();
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  };

  const copy = async (code: string) => {
    await navigator.clipboard.writeText(code);
    toast.success("Copied");
  };

  const remove = async (code: string) => {
    if (!confirm(`Delete code ${code}? This cannot be undone.`)) return;
    try { await deleteLicense(code); toast.success("Deleted"); refresh(); }
    catch (e) { toast.error((e as Error).message); }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-3xl">Pass codes</h1>
        <p className="text-sm text-muted-foreground mt-1">Generate activation codes to sell. Each code activates one admin account for the chosen duration.</p>
      </div>

      <Card className="p-6 space-y-4">
        <h2 className="font-display text-xl">Generate a new code</h2>
        <div className="grid sm:grid-cols-3 gap-4 items-end">
          <div>
            <Label>Duration</Label>
            <Select value={preset} onValueChange={setPreset}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {DURATION_PRESETS.map(p => (
                  <SelectItem key={p.days} value={String(p.days)}>{p.label}</SelectItem>
                ))}
                <SelectItem value="custom">Custom…</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {preset === "custom" && (
            <div>
              <Label>Days</Label>
              <Input type="number" min={1} value={customDays} onChange={e => setCustomDays(parseInt(e.target.value) || 1)} />
            </div>
          )}
          <div className={preset === "custom" ? "" : "sm:col-span-2"}>
            <Label>Note (optional)</Label>
            <Input value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. customer name / order #" />
          </div>
        </div>
        <Button variant="premium" onClick={generate} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <KeyRound className="h-4 w-4 mr-2" />}
          Generate code ({days} days)
        </Button>
        {lastCode && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-accent/15 border border-accent/30">
            <code className="font-mono text-base flex-1">{lastCode}</code>
            <Button size="sm" variant="outline" onClick={() => copy(lastCode)}><Copy className="h-3 w-3 mr-1" />Copy</Button>
          </div>
        )}
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl">All codes</h2>
          <Button size="sm" variant="ghost" onClick={refresh} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />Refresh
          </Button>
        </div>
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No codes yet — generate one above.</p>
        ) : (
          <div className="space-y-2">
            {items.map(it => {
              const expired = it.expiresAt ? new Date(it.expiresAt).getTime() < Date.now() : false;
              return (
                <div key={it.code} className="flex flex-wrap items-center gap-3 p-3 rounded-lg border border-border">
                  <code className="font-mono text-sm">{it.code}</code>
                  <Badge variant={it.used ? (expired ? "destructive" : "default") : "secondary"}>
                    {it.used ? (expired ? "Expired" : "Active") : "Unused"}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{it.durationDays} days</span>
                  {it.note && <span className="text-xs text-muted-foreground italic">"{it.note}"</span>}
                  {it.expiresAt && <span className="text-xs text-muted-foreground">exp {new Date(it.expiresAt).toLocaleDateString()}</span>}
                  <div className="ml-auto flex gap-1">
                    <Button size="sm" variant="ghost" onClick={() => copy(it.code)}><Copy className="h-3 w-3" /></Button>
                    <Button size="sm" variant="ghost" onClick={() => remove(it.code)}><Trash2 className="h-3 w-3" /></Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
