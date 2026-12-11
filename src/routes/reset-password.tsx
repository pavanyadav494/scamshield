import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Backdrop } from "@/components/backdrop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useSessionUser } from "@/lib/auth-context";

const DESCRIPTION = "Choose a new password for your ScamShield account.";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — ScamShield" },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Set a new password — ScamShield" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  // The reset link signs the visitor in; the root auth listener reports that session here.
  const { user, ready } = useSessionUser();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    toast.success("Your password has been changed.");
    void navigate({ to: "/scan", replace: true });
  }

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Backdrop />
      <div className="w-full max-w-sm animate-rise">
        <Link
          to="/"
          className="flex items-center justify-center gap-2.5 font-display text-xl font-bold"
        >
          <span className="glow-primary grid size-9 place-items-center rounded-lg border border-primary/40 bg-primary/10">
            <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
          </span>
          ScamShield
        </Link>
        <div className="glass hud-corners mt-8 rounded-xl border border-border p-7">
          <h1 className="font-display text-2xl font-bold tracking-tight">Set a new password</h1>
          {!ready ? (
            <p className="mt-3 text-sm text-muted-foreground">Checking your reset link…</p>
          ) : !user ? (
            <>
              <p className="mt-3 text-sm text-muted-foreground">
                This reset link has expired or was already used. Ask for a new one from the sign-in
                page.
              </p>
              <Button asChild className="mt-5 h-10 w-full">
                <Link to="/auth">Back to sign in</Link>
              </Button>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="new-password">New password</Label>
                <Input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error ? (
                <p role="alert" className="rounded-md bg-risk-high/10 p-3 text-sm text-risk-high">
                  {error}
                </p>
              ) : null}
              <Button type="submit" className="glow-primary h-10" disabled={busy}>
                {busy ? "Please wait…" : "Save new password"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
