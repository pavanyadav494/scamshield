import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Backdrop, ShieldRadar } from "@/components/backdrop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useSessionUser } from "@/lib/auth-context";
import { isValidUsername, USERNAME_HINT } from "@/lib/username";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — ScamShield" },
      {
        name: "description",
        content:
          "Sign in to ScamShield to scan suspicious content and keep your private scan history.",
      },
      { property: "og:title", content: "Sign in — ScamShield" },
      {
        property: "og:description",
        content:
          "Sign in to ScamShield to scan suspicious content and keep your private scan history.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";

const HEADINGS: Record<Mode, string> = {
  signin: "Sign in",
  signup: "Create your account",
  forgot: "Reset your password",
};
const SUBMIT_LABELS: Record<Mode, string> = {
  signin: "Sign in",
  signup: "Create account",
  forgot: "Send reset link",
};

function AuthPage() {
  const { user } = useSessionUser();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) void navigate({ to: "/scan", replace: true });
  }, [user, navigate]);

  function switchMode(next: Mode) {
    setMode(next);
    setNotice(null);
    setError(null);
  }

  async function submit(): Promise<string | null> {
    if (mode === "forgot") {
      const { error: e } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (e) return e.message;
      setNotice("If that email has an account, a link to set a new password is on its way.");
      return null;
    }
    if (mode === "signin") {
      const { error: e } = await supabase.auth.signInWithPassword({ email, password });
      if (!e) return null;
      return e.message === "Invalid login credentials"
        ? "That email and password don't match. Please try again."
        : e.message;
    }
    const name = username.trim();
    if (!isValidUsername(name)) return `Username must be ${USERNAME_HINT}`;
    const { data: free, error: checkError } = await supabase.rpc("is_username_available", {
      candidate: name,
    });
    if (checkError) return "We couldn't check that username. Please try again.";
    if (!free) return "That username is already taken. Please pick another.";
    const { data, error: e } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth`, data: { username: name } },
    });
    if (e) return e.message;
    if (!data.session)
      setNotice(
        "Almost done — open the email we sent you and click the link to finish signing up.",
      );
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      setError(await submit());
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setBusy(false);
  }

  return (
    <main className="relative isolate grid min-h-screen bg-background lg:grid-cols-2">
      <Backdrop />
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-card/40 p-12 lg:flex">
        <p className="font-mono text-xs tracking-[0.3em] text-primary uppercase">
          Detect before you trust
        </p>
        <ShieldRadar className="mx-auto max-w-sm" />
        <div>
          <p className="font-display text-4xl leading-tight font-extrabold tracking-tight">
            One paste. <span className="text-gradient">One clear answer.</span>
          </p>
          <ul className="mt-6 grid gap-2 text-sm text-muted-foreground">
            {[
              "A 0–100 risk score in seconds",
              "Suspicious phrases highlighted and explained",
              "A private history of everything you check",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-primary" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <div className="flex items-center justify-center px-4 py-12">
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
            <h1 className="font-display text-2xl font-bold tracking-tight">{HEADINGS[mode]}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {mode === "forgot"
                ? "Enter your email and we'll send you a link to set a new password."
                : "Your scan history stays private to you."}
            </p>

            <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
              {mode === "signup" ? (
                <div className="grid gap-1.5">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    autoComplete="username"
                    required
                    minLength={3}
                    maxLength={20}
                    aria-describedby="username-hint"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                  <p id="username-hint" className="text-xs text-muted-foreground">
                    {USERNAME_HINT}
                  </p>
                </div>
              ) : null}
              <div className="grid gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              {mode !== "forgot" ? (
                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    {mode === "signin" ? (
                      <button
                        type="button"
                        className="text-xs text-primary underline-offset-4 hover:underline"
                        onClick={() => switchMode("forgot")}
                      >
                        Forgot password?
                      </button>
                    ) : null}
                  </div>
                  <Input
                    id="password"
                    type="password"
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              ) : null}
              {error ? (
                <p role="alert" className="rounded-md bg-risk-high/10 p-3 text-sm text-risk-high">
                  {error}
                </p>
              ) : null}
              <Button type="submit" className="glow-primary h-10" disabled={busy}>
                {busy ? "Please wait…" : SUBMIT_LABELS[mode]}
              </Button>
            </form>
            {notice ? (
              <p role="status" className="mt-4 rounded-md bg-muted p-3 text-sm">
                {notice}
              </p>
            ) : null}
          </div>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            {mode === "signin" ? "New here?" : "Already have an account?"}{" "}
            <button
              type="button"
              className="font-medium text-primary underline-offset-4 hover:underline"
              onClick={() => switchMode(mode === "signin" ? "signup" : "signin")}
            >
              {mode === "signin" ? "Create an account" : "Back to sign in"}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}
