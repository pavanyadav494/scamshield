import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, ScanSearch } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ScanResultCard } from "@/components/scan-result-card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MAX_CONTENT_LENGTH, type ContentType } from "@/lib/scam-rules";
import { useSessionUser } from "@/lib/auth-context";
import { saveScan } from "@/lib/scan-store";
import { analyzeContent } from "@/lib/scan.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/scan")({
  head: () => ({
    meta: [
      { title: "Scan — ScamShield" },
      { name: "description", content: "Paste a message, email or link to get a scam risk score with explanations." },
      { property: "og:title", content: "Scan — ScamShield" },
      { property: "og:description", content: "Paste a message, email or link to get a scam risk score with explanations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ScanPage,
});

const TYPES: { value: ContentType; label: string; placeholder: string }[] = [
  { value: "message", label: "Message", placeholder: "Paste the SMS or chat message here…" },
  { value: "email", label: "Email", placeholder: "Paste the email, including the subject and sender if you have them…" },
  { value: "url", label: "Link", placeholder: "Paste the web address, e.g. http://example-login.xyz/verify" },
];

const SAMPLES: { label: string; type: ContentType; text: string }[] = [
  {
    label: "Bank OTP text",
    type: "message",
    text: "URGENT: Your SBI account will be blocked today. Update your KYC immediately at http://sbi-kyc-update.xyz/login and share the OTP sent to your phone.",
  },
  {
    label: "Prize email",
    type: "email",
    text: "Subject: Congratulations! You have won $50,000\n\nDear winner, to claim your prize pay the processing fee of $200 via gift cards within 24 hours. Reply with your card details.",
  },
  { label: "Normal message", type: "message", text: "Hi! Running 10 minutes late for dinner, see you at the restaurant." },
];

function ScanPage() {
  const [contentType, setContentType] = useState<ContentType>("message");
  const [content, setContent] = useState("");
  const queryClient = useQueryClient();
  const { user } = useSessionUser();
  const analyze = useServerFn(analyzeContent);
  const mutation = useMutation({
    mutationFn: analyze,
    onSuccess: (result) => {
      if (user) {
        try {
          saveScan(user.id, result);
        } catch {
          toast.error("This scan could not be saved to your history on this device.");
        }
      }
      return queryClient.invalidateQueries({ queryKey: ["scans"] });
    },
    onError: () => toast.error("The scan could not be completed. Please try again."),
  });

  const trimmed = content.trim();
  const active = TYPES.find((t) => t.value === contentType) ?? TYPES[0];

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (trimmed.length < 3) return;
    mutation.mutate({ data: { content: trimmed, contentType } });
  }

  return (
    <div className="grid gap-8">
      <div className="animate-rise">
        <p className="font-mono text-xs tracking-[0.3em] text-primary uppercase">Scanner</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Scan something <span className="text-gradient">suspicious</span>
        </h1>
        <p className="mt-2 text-muted-foreground">Paste it below and get a risk score in a few seconds.</p>
      </div>

      <form onSubmit={handleSubmit} className="glass hud-corners rounded-xl border border-border">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
          <div role="radiogroup" aria-label="What are you checking?" className="inline-flex rounded-full border border-border bg-background/60 p-1">
            {TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                role="radio"
                aria-checked={contentType === t.value}
                onClick={() => setContentType(t.value)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  contentType === t.value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className="flex items-center gap-2 font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
            <span className={cn("size-1.5 rounded-full bg-primary", mutation.isPending && "animate-ping")} />
            {mutation.isPending ? "Scanning" : "Ready"}
          </span>
        </div>
        <div className="p-5">
          <div className="relative overflow-hidden rounded-lg">
            <Textarea
              aria-label="Content to scan"
              className="min-h-44 resize-y border-border bg-background/60 font-mono text-sm leading-relaxed"
              placeholder={active?.placeholder}
              maxLength={MAX_CONTENT_LENGTH}
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            {mutation.isPending ? (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-background/40">
                <div className="absolute inset-x-0 h-20 -translate-y-full animate-scan-sweep border-b border-primary bg-linear-to-b from-transparent to-primary/20" />
              </div>
            ) : null}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              Try an example:
              {SAMPLES.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  className="rounded-full border border-border px-3 py-1 transition-colors hover:border-primary hover:bg-primary/10 hover:text-foreground"
                  onClick={() => {
                    setContent(s.text);
                    setContentType(s.type);
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-muted-foreground">
                {content.length}/{MAX_CONTENT_LENGTH}
              </span>
              <Button
                type="submit"
                size="lg"
                className="glow-primary rounded-full"
                disabled={mutation.isPending || trimmed.length < 3}
              >
                {mutation.isPending ? <Loader2 className="animate-spin" /> : <ScanSearch />}
                {mutation.isPending ? "Analyzing…" : "Analyze"}
              </Button>
            </div>
          </div>
        </div>
      </form>

      {mutation.data && !mutation.isPending ? <ScanResultCard result={mutation.data} /> : null}
    </div>
  );
}
