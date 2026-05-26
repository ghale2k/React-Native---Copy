import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { db } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { exportRangeToExcel, exportBackupBrewly, importBackupBrewly, type RangePreset } from "@/lib/excel";
import { Download, Upload, FileSpreadsheet, Save } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/settings")({ component: SettingsPage });

function SettingsPage() {
  const [s, setS] = useState(() => db.settings.get());
  const [preset, setPreset] = useState<RangePreset>("month");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const save = () => { db.settings.set(s); toast.success("Settings saved"); };

  const onImport = async (file: File) => {
    try {
      await importBackupBrewly(file);
      toast.success("Backup restored. Reloading…");
      setTimeout(() => window.location.reload(), 600);
    } catch (e) { toast.error((e as Error).message); }
  };

  const doExport = () => {
    try {
      exportRangeToExcel(preset, from, to);
      toast.success("Excel exported");
    } catch (e) { toast.error((e as Error).message); }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="font-display text-3xl">Settings</h1>

      <Card className="p-6 space-y-4">
        <h2 className="font-display text-xl">Cafe details</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2"><Label>Cafe name</Label><Input value={s.cafeName} onChange={e => setS({ ...s, cafeName: e.target.value })} /></div>
          <div><Label>Currency</Label><Input value={s.currency} onChange={e => setS({ ...s, currency: e.target.value })} /></div>
          <div><Label>Tax rate (%)</Label><Input type="number" step="0.1" value={s.taxRate} onChange={e => setS({ ...s, taxRate: parseFloat(e.target.value) || 0 })} /></div>
        </div>
        <Button variant="premium" onClick={save}><Save className="h-4 w-4 mr-2" />Save changes</Button>
      </Card>

      <Card className="p-6 space-y-5">
        <div>
          <h2 className="font-display text-xl">Export data</h2>
          <p className="text-sm text-muted-foreground mt-1">Pick a time range and download an Excel report.</p>
        </div>
        <div className="grid sm:grid-cols-4 gap-3 items-end">
          <div className="sm:col-span-2">
            <Label>Range</Label>
            <Select value={preset} onValueChange={(v) => setPreset(v as RangePreset)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">Last 7 days</SelectItem>
                <SelectItem value="month">Last month</SelectItem>
                <SelectItem value="year">Last year</SelectItem>
                <SelectItem value="all">All time</SelectItem>
                <SelectItem value="custom">Custom…</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {preset === "custom" && (
            <>
              <div><Label>From</Label><Input type="date" value={from} onChange={e => setFrom(e.target.value)} /></div>
              <div><Label>To</Label><Input type="date" value={to} onChange={e => setTo(e.target.value)} /></div>
            </>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="premium" onClick={doExport}><FileSpreadsheet className="h-4 w-4 mr-2" />Export to Excel (.xlsx)</Button>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="font-display text-xl">Backup & transfer</h2>
        <p className="text-sm text-muted-foreground">
          Download a Brewly-only backup file (.brewly) you can restore on another device. This format is unique to this app.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => exportBackupBrewly()}><Download className="h-4 w-4 mr-2" />Download backup (.brewly)</Button>
          <Button variant="premium" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4 mr-2" />Restore backup</Button>
          <input ref={fileRef} type="file" accept=".brewly" hidden
            onChange={e => { const f = e.target.files?.[0]; if (f) onImport(f); }} />
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="font-display text-xl mb-2">About</h2>
        <p className="text-sm text-muted-foreground">All data is stored locally on this device. Each device has its own users, menu, inventory and orders. Use the backup file to move everything to another device.</p>
      </Card>
    </div>
  );
}
