import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { KeyRound } from "lucide-react";

export const Route = createFileRoute("/_app/licenses")({ component: LicensesPage });

function LicensesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";

  useEffect(() => { if (user && !isAdmin) navigate({ to: "/" }); }, [user, isAdmin, navigate]);

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-3xl">License Codes</h1>
        <p className="text-sm text-muted-foreground">How to issue codes to paying customers.</p>
      </div>

      <Card className="p-6 space-y-3">
        <h2 className="font-display text-xl flex items-center gap-2"><KeyRound className="h-5 w-5" />Use the offline generator</h2>
        <p className="text-sm">
          Open <code>code-generator.html</code> on your own computer (double-click the file).
          Type your <strong>license secret</strong> (the same value you put in the app's
          <code> VITE_LICENSE_SECRET</code> env var), choose a duration (default 365 days),
          and click <strong>Generate</strong>. Email the resulting code to your customer.
        </p>
        <p className="text-sm text-muted-foreground">
          The code carries its own expiry. The app verifies it offline using the same secret —
          no internet, no Firebase, no admin sign-in required to generate codes.
        </p>
        <p className="text-xs text-muted-foreground">
          Keep your secret private. Anyone with it can generate valid codes. To invalidate
          all old codes at once, change <code>VITE_LICENSE_SECRET</code> and rebuild the app.
        </p>
      </Card>
    </div>
  );
}
