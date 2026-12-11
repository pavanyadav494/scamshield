import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

/** Decorative grid + glow behind a page. Parent needs `relative isolate`. */
export function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[900px] overflow-hidden">
      <div className="bg-grid mask-fade absolute inset-0" />
      <div className="absolute -top-48 left-1/2 h-[480px] w-[min(900px,100%)] -translate-x-1/2 rounded-full bg-primary/12 blur-3xl" />
    </div>
  );
}

const BLIPS = [
  { top: "22%", left: "68%", color: "bg-risk-high", delay: "0s" },
  { top: "66%", left: "24%", color: "bg-risk-medium", delay: "1.2s" },
  { top: "74%", left: "70%", color: "bg-risk-high", delay: "2.4s" },
  { top: "30%", left: "20%", color: "bg-primary", delay: "0.6s" },
];

/** Decorative radar with the shield at its centre. */
export function ShieldRadar({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("relative aspect-square w-full", className)}>
      {[0, 14, 28, 40].map((inset) => (
        <div key={inset} className="absolute rounded-full border border-primary/20" style={{ inset: `${inset}%` }} />
      ))}
      <div className="absolute inset-x-0 top-1/2 h-px bg-primary/15" />
      <div className="absolute inset-y-0 left-1/2 w-px bg-primary/15" />
      <div className="absolute inset-0 animate-radar rounded-full" style={{ backgroundImage: "var(--gradient-radar)" }} />
      {BLIPS.map((b) => (
        <span key={b.top + b.left} className="absolute size-2" style={{ top: b.top, left: b.left }}>
          <span className={cn("absolute inset-0 animate-ping rounded-full", b.color)} style={{ animationDelay: b.delay, animationDuration: "2.4s" }} />
          <span className={cn("absolute inset-0 rounded-full", b.color)} />
        </span>
      ))}
      <div className="absolute inset-0 grid place-items-center">
        <div className="glow-primary grid size-20 place-items-center rounded-2xl border border-primary/50 bg-card">
          <ShieldCheck className="size-9 text-primary" />
        </div>
      </div>
    </div>
  );
}
