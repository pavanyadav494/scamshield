import { AlertTriangle, CheckCircle2, ShieldAlert, Sparkles } from "lucide-react";
import { RiskGauge } from "@/components/risk-gauge";
import { splitByPhrases, type RiskLevel } from "@/lib/scam-rules";
import type { ScanResult } from "@/lib/scan-types";
import { cn } from "@/lib/utils";

export const LEVEL_LABEL: Record<RiskLevel, string> = {
  low: "Low risk",
  medium: "Medium risk",
  high: "High risk",
};
export const LEVEL_TEXT: Record<RiskLevel, string> = {
  low: "text-risk-low",
  medium: "text-risk-medium",
  high: "text-risk-high",
};
export const LEVEL_BG: Record<RiskLevel, string> = {
  low: "bg-risk-low",
  medium: "bg-risk-medium",
  high: "bg-risk-high",
};
const LEVEL_WASH: Record<RiskLevel, string> = {
  low: "from-risk-low/12",
  medium: "from-risk-medium/12",
  high: "from-risk-high/14",
};
const VERDICT: Record<RiskLevel, string> = {
  low: "Looks safe",
  medium: "Be careful",
  high: "Likely a scam",
};
const ZONES: RiskLevel[] = ["low", "medium", "high"];

export function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-current/40 bg-current/5 px-2.5 py-0.5 text-xs font-medium",
        LEVEL_TEXT[level],
      )}
    >
      <span className={cn("size-1.5 rounded-full", LEVEL_BG[level])} />
      {LEVEL_LABEL[level]}
    </span>
  );
}

const SECTION_TITLE = "font-mono text-[11px] tracking-[0.25em] text-muted-foreground uppercase";

export function ScanResultCard({ result }: { result: ScanResult }) {
  const Icon = result.riskLevel === "low" ? CheckCircle2 : result.riskLevel === "medium" ? AlertTriangle : ShieldAlert;
  const segments = splitByPhrases(result.content, result.suspiciousPhrases);

  return (
    <section aria-label="Scan result" className="animate-rise overflow-hidden rounded-xl border border-border bg-card">
      <div
        className={cn(
          "grid gap-6 border-b border-border bg-linear-to-br to-transparent p-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:p-8",
          LEVEL_WASH[result.riskLevel],
        )}
      >
        <div className="justify-self-center">
          <RiskGauge score={result.riskScore} level={result.riskLevel} testId="risk-score" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <RiskBadge level={result.riskLevel} />
            {result.aiUsed ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground">
                <Sparkles className="size-3 text-primary" aria-hidden="true" /> Rules + AI
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">Rules only (AI was unavailable)</span>
            )}
          </div>
          <p className={cn("mt-3 flex items-center gap-2 font-display text-2xl font-bold tracking-tight sm:text-3xl", LEVEL_TEXT[result.riskLevel])}>
            <Icon className="size-6 shrink-0" aria-hidden="true" />
            {VERDICT[result.riskLevel]}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-foreground/90">{result.summary}</p>

          <div
            className="relative mt-5"
            role="meter"
            aria-label="Risk score"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={result.riskScore}
          >
            <div className="grid grid-cols-3 gap-1">
              {ZONES.map((z) => (
                <div
                  key={z}
                  className={cn("h-1.5 rounded-full", LEVEL_BG[z], z === result.riskLevel ? "opacity-100" : "opacity-25")}
                />
              ))}
            </div>
            <span
              className="absolute -top-1 h-3.5 w-1 -translate-x-1/2 rounded-full bg-foreground"
              style={{ left: `${result.riskScore}%` }}
            />
            <div className="mt-1.5 grid grid-cols-3 gap-1 font-mono text-[10px] text-muted-foreground">
              <span>Low</span>
              <span>Medium</span>
              <span>High</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-8 p-6 sm:p-8">
        <div>
          <h3 className={SECTION_TITLE}>What you submitted</h3>
          <p className="mt-3 rounded-lg border border-border bg-background/60 p-4 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap">
            {segments.map((s, i) =>
              s.hit ? (
                <mark
                  key={i}
                  className="rounded-sm bg-highlight px-0.5 text-foreground underline decoration-risk-high decoration-wavy decoration-1 underline-offset-4"
                >
                  {s.text}
                </mark>
              ) : (
                <span key={i}>{s.text}</span>
              ),
            )}
          </p>
          {result.suspiciousPhrases.length > 0 ? (
            <p className="mt-2 text-xs text-muted-foreground">Highlighted parts look suspicious.</p>
          ) : null}
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h3 className={SECTION_TITLE}>Warning signs</h3>
            {result.indicators.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No common scam signs found.</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {result.indicators.map((ind, i) => (
                  <li
                    key={ind.title}
                    className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg border border-border bg-background/40 p-3 text-sm"
                  >
                    <span className={cn("font-mono text-xs", LEVEL_TEXT[result.riskLevel])}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="font-medium">{ind.title}</p>
                      <p className="mt-0.5 text-muted-foreground">{ind.explanation}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3 className={SECTION_TITLE}>What to do</h3>
            <ul className="mt-3 grid gap-2">
              {result.recommendations.map((rec) => (
                <li
                  key={rec}
                  className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm"
                >
                  <CheckCircle2 className="mt-0.5 size-4 text-primary" aria-hidden="true" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="border-t border-border pt-4 text-xs text-muted-foreground">
          This score is indicative only. When in doubt, contact the organisation through a channel
          you already trust.
        </p>
      </div>
    </section>
  );
}
