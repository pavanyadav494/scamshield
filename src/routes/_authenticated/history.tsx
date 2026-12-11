import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ChevronDown, FlaskConical, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { LEVEL_BG, LEVEL_TEXT, RiskBadge, ScanResultCard } from "@/components/scan-result-card";
import { Button } from "@/components/ui/button";
import { useSessionUser } from "@/lib/auth-context";
import type { RiskLevel } from "@/lib/scam-rules";
import { historyQuery } from "@/lib/scan-queries";
import { generateDemoScans } from "@/lib/demo-scans";
import { addScans, deleteScan } from "@/lib/scan-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({
    meta: [
      { title: "History — ScamShield" },
      { name: "description", content: "Your past scans and risk statistics, saved in this browser." },
      { property: "og:title", content: "History — ScamShield" },
      { property: "og:description", content: "Your past scans and risk statistics, saved in this browser." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(historyQuery),
  component: HistoryPage,
  errorComponent: HistoryError,
  notFoundComponent: () => <p className="text-muted-foreground">Nothing here.</p>,
});

function HistoryError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <p>Your history could not be loaded.</p>
      <Button
        className="mt-4"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

const TYPE_LABEL = { message: "Message", email: "Email", url: "Link" } as const;
const LEVELS: RiskLevel[] = ["high", "medium", "low"];
const LEVEL_NAME: Record<RiskLevel, string> = { high: "High risk", medium: "Medium risk", low: "Low risk" };

function HistoryPage() {
  const { data } = useSuspenseQuery(historyQuery);
  const [openId, setOpenId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { user } = useSessionUser();
  const remove = useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error("not signed in");
      deleteScan(user.id, id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["scans"] }),
    onError: () => toast.error("That scan could not be deleted."),
  });
  const { counts, scans } = data;

  function addDemoScans() {
    if (!user) return;
    try {
      addScans(user.id, generateDemoScans(8));
      toast.success("Demo scans added to your history.");
    } catch {
      toast.error("Demo scans could not be saved on this device.");
    }
    void queryClient.invalidateQueries({ queryKey: ["scans"] });
  }

  return (
    <div className="grid gap-8">
      <div className="animate-rise">
        <p className="font-mono text-xs tracking-[0.3em] text-primary uppercase">History</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Your scan <span className="text-gradient">history</span>
        </h1>
        <p className="mt-2 text-muted-foreground">Saved in this browser only, for your account.</p>
        <Button variant="outline" className="mt-4 rounded-full" onClick={addDemoScans}>
          <FlaskConical />
          Add demo scans
        </Button>
      </div>

      <section aria-label="Statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="hud-corners rounded-xl border border-primary/30 bg-card p-5">
          <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">Total scans</p>
          <p data-testid="stat-total" className="mt-3 font-display text-5xl font-extrabold text-gradient">
            {counts.total}
          </p>
        </div>
        {LEVELS.map((level) => (
          <div key={level} className="rounded-xl border border-border bg-card p-5">
            <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
              <span className={cn("size-1.5 rounded-full", LEVEL_BG[level])} />
              {LEVEL_NAME[level]}
            </p>
            <p className={cn("mt-3 font-display text-5xl font-extrabold", LEVEL_TEXT[level])}>{counts[level]}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full", LEVEL_BG[level])}
                style={{ width: `${counts.total ? (counts[level] / counts.total) * 100 : 0}%` }}
              />
            </div>
          </div>
        ))}
      </section>

      {scans.length === 0 ? (
        <div className="rounded-xl border border-dashed border-primary/30 bg-card/40 p-12 text-center">
          <p className="text-muted-foreground">You have not scanned anything yet.</p>
          <Button asChild className="glow-primary mt-4 rounded-full">
            <Link to="/scan">Run your first scan</Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-3">
          {scans.map((scan) => {
            const open = openId === scan.id;
            return (
              <li
                key={scan.id}
                className={cn(
                  "relative overflow-hidden rounded-xl border bg-card transition-colors",
                  open ? "border-primary/40" : "border-border hover:border-primary/30",
                )}
              >
                <span aria-hidden="true" className={cn("absolute inset-y-0 left-0 w-1", LEVEL_BG[scan.riskLevel])} />
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-4 pr-4 pl-6">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : scan.id)}
                    className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 text-left"
                  >
                    <span className={cn("w-12 font-mono text-3xl font-semibold", LEVEL_TEXT[scan.riskLevel])}>
                      {scan.riskScore}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-mono text-sm">{scan.content}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <RiskBadge level={scan.riskLevel} />
                        {TYPE_LABEL[scan.contentType]} · {new Date(scan.createdAt).toLocaleString()}
                      </span>
                    </span>
                    <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} />
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete scan"
                    disabled={remove.isPending}
                    onClick={() => remove.mutate(scan.id)}
                  >
                    <Trash2 />
                  </Button>
                </div>
                {open ? (
                  <div className="border-t border-border p-4">
                    <ScanResultCard result={scan} />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
