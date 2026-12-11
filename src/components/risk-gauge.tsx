import { useEffect, useState } from "react";
import type { RiskLevel } from "@/lib/scam-rules";
import { cn } from "@/lib/utils";

const TEXT: Record<RiskLevel, string> = {
  low: "text-risk-low",
  medium: "text-risk-medium",
  high: "text-risk-high",
};

const R = 52;
const CIRC = 2 * Math.PI * R;

/** Circular 0–100 score dial. Purely presentational. */
export function RiskGauge({
  score,
  level,
  size = 148,
  testId,
}: {
  score: number;
  level: RiskLevel;
  size?: number;
  testId?: string;
}) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(score));
    return () => cancelAnimationFrame(id);
  }, [score]);

  return (
    <div className={cn("relative shrink-0", TEXT[level])} style={{ width: size, height: size }}>
      <svg viewBox="0 0 128 128" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="64" cy="64" r="61" fill="none" className="stroke-current opacity-30" strokeWidth="1" strokeDasharray="1 5" />
        <circle cx="64" cy="64" r={R} fill="none" className="stroke-muted" strokeWidth="7" />
        <circle
          cx="64"
          cy="64"
          r={R}
          fill="none"
          className="stroke-current drop-shadow-[0_0_6px_currentColor]"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - shown / 100)}
          style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(0.2, 0.7, 0.2, 1)" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span data-testid={testId} className="font-mono leading-none font-semibold" style={{ fontSize: size * 0.3 }}>
          {score}
        </span>
        <span className="mt-1 font-mono text-[10px] tracking-widest text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}
