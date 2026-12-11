import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSessionUser } from "@/lib/auth-context";

export function SiteHeader() {
  const { user, ready } = useSessionUser();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  const navClass =
    "rounded-full px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground data-[status=active]:bg-primary/15 data-[status=active]:text-primary";

  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link to="/" className="flex shrink-0 items-center gap-2.5 font-display text-lg font-bold tracking-tight">
          <span className="glow-primary grid size-8 place-items-center rounded-lg border border-primary/40 bg-primary/10">
            <ShieldCheck className="size-4.5 text-primary" aria-hidden="true" />
          </span>
          ScamShield
        </Link>
        <nav className="flex min-w-0 items-center gap-1">
          {user ? (
            <>
              <Link to="/scan" className={navClass}>
                Scan
              </Link>
              <Link to="/history" className={navClass}>
                History
              </Link>
              <span className="hidden max-w-32 truncate px-2 font-mono text-xs text-primary sm:inline">
                @{user.username}
              </span>
              <Button variant="ghost" size="sm" className="rounded-full" onClick={handleSignOut}>
                Sign out
              </Button>
            </>
          ) : ready ? (
            <Button asChild size="sm" className="rounded-full px-4">
              <Link to="/auth">Sign in</Link>
            </Button>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
