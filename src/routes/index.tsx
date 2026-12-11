import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Link2, ListChecks, Lock, Mail, MessageSquareWarning, ScanSearch, ShieldCheck } from "lucide-react";
import { Backdrop, ShieldRadar } from "@/components/backdrop";
import { RiskGauge } from "@/components/risk-gauge";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { useSessionUser } from "@/lib/auth-context";

const DESCRIPTION =
  "Paste a suspicious message, email or link. ScamShield gives it a 0–100 risk score, explains the warning signs and tells you what to do.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ScamShield — AI-Powered Scam Detection" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "ScamShield — AI-Powered Scam Detection" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const CHECKS = [
  {
    icon: MessageSquareWarning,
    title: "Messages",
    text: "SMS and chat texts asking for OTPs, payments or urgent action.",
    sample: "Share the OTP to stop your account being blocked…",
  },
  {
    icon: Mail,
    title: "Emails",
    text: "Fake account alerts, prize notices and impersonated senders.",
    sample: "Subject: You have won! Pay the processing fee…",
  },
  {
    icon: Link2,
    title: "Links",
    text: "Shortened, look-alike and insecure web addresses.",
    sample: "http://bank-kyc-update.xyz/login",
  },
];

const STEPS = [
  { icon: ScanSearch, title: "Paste it", text: "Drop in the message, email or link you are unsure about." },
  { icon: ShieldCheck, title: "Get a risk score", text: "Rule checks and AI rate it from 0 to 100 as Low, Medium or High risk." },
  { icon: ListChecks, title: "Know what to do", text: "See the suspicious phrases, why they matter and the safe next step." },
];

const FACTS = [
  { value: "0–100", label: "Risk score" },
  { value: "3", label: "Risk levels" },
  { value: "Rules + AI", label: "Two checks in one" },
  { value: "Private", label: "History only you see" },
];

const THREATS = [
  "OTP requests",
  "Urgent payment demands",
  "Fake account verification",
  "Prize and lottery claims",
  "Shortened links",
  "Look-alike web addresses",
  "Gift card payments",
  "Account blocked threats",
];

const DEMO_SIGNS = ["Threatens to block your account", "Hides the real address behind a short link", "Asks you to share an OTP"];

const MARK = "rounded-sm bg-highlight px-0.5 text-foreground underline decoration-risk-high decoration-wavy decoration-1 underline-offset-4";
const EYEBROW = "font-mono text-xs tracking-[0.3em] text-primary uppercase";

function Index() {
  const { user } = useSessionUser();
  const cta = user ? "/scan" : "/auth";
  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-background">
      <Backdrop />
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-4 pt-16 pb-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:pt-24 lg:pb-28">
          <div className="animate-rise text-center lg:text-left">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-[11px] tracking-[0.25em] text-primary uppercase">
              <span className="relative flex size-1.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-primary" />
                <span className="relative size-1.5 rounded-full bg-primary" />
              </span>
              Detect before you trust
            </p>
            <h1 className="mt-6 font-display text-5xl leading-[1.02] font-extrabold tracking-tight text-balance sm:text-6xl">
              Spot the scam <span className="text-gradient">before it spots you.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-base text-muted-foreground sm:text-lg lg:mx-0">{DESCRIPTION}</p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <Button asChild size="lg" className="glow-primary h-12 rounded-full px-7 text-base">
                <Link to={cta}>
                  {user ? "Open the scanner" : "Start scanning free"}
                  <ArrowRight />
                </Link>
              </Button>
              <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <Lock className="size-3.5 text-primary" aria-hidden="true" /> Your scans stay private
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg animate-rise" style={{ animationDelay: "0.15s" }}>
            <div aria-hidden="true" className="absolute -inset-8 -z-10 rounded-full bg-primary/10 blur-3xl" />
            <div className="glass hud-corners rounded-xl border border-border">
              <div className="flex items-center justify-between border-b border-border px-5 py-3 font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
                <span className="flex items-center gap-2">
                  <span className="size-1.5 animate-pulse rounded-full bg-risk-high" />
                  Incoming message
                </span>
                <span>Example</span>
              </div>
              <div className="relative overflow-hidden px-5 py-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 h-20 -translate-y-full animate-scan-sweep border-b border-primary bg-linear-to-b from-transparent to-primary/15"
                />
                <p className="font-mono text-sm leading-loose text-foreground/90">
                  Dear customer, your account will be <mark className={MARK}>blocked today</mark>.{" "}
                  <mark className={MARK}>Verify your KYC</mark> at <mark className={MARK}>bit.ly/kyc-upd8</mark> and{" "}
                  <mark className={MARK}>share the OTP</mark>.
                </p>
              </div>
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5 border-t border-border px-5 py-5">
                <RiskGauge score={92} level="high" size={112} />
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold text-risk-high">Likely a scam</p>
                  <ul className="mt-2 grid gap-1.5 text-xs text-muted-foreground">
                    {DEMO_SIGNS.map((s) => (
                      <li key={s} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
                        <span className="mt-1.5 size-1 rounded-full bg-risk-high" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            <span className="glass absolute -top-4 -right-2 hidden animate-float rounded-full border border-risk-high/40 px-3 py-1 font-mono text-[11px] text-risk-high sm:block">
              OTP request
            </span>
            <span
              className="glass absolute -bottom-4 -left-2 hidden animate-float rounded-full border border-risk-medium/40 px-3 py-1 font-mono text-[11px] text-risk-medium sm:block"
              style={{ animationDelay: "1.5s" }}
            >
              Shortened link
            </span>
          </div>
        </section>

        <section aria-label="What ScamShield looks for" className="border-y border-border bg-card/40 py-4">
          <div className="overflow-hidden mask-[linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
            <div className="flex w-max animate-marquee gap-10 font-mono text-xs tracking-widest text-muted-foreground uppercase">
              {[...THREATS, ...THREATS].map((t, i) => (
                <span key={i} aria-hidden={i >= THREATS.length} className="flex items-center gap-3 whitespace-nowrap">
                  <span className="size-1 rounded-full bg-primary" />
                  {t}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border lg:grid-cols-4">
            {FACTS.map((f) => (
              <div key={f.label} className="bg-card p-6">
                <dd className="font-display text-3xl font-bold text-gradient">{f.value}</dd>
                <dt className="mt-1 text-sm text-muted-foreground">{f.label}</dt>
              </div>
            ))}
          </dl>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20">
          <p className={EYEBROW}>How it works</p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Three steps from doubt to a clear answer.
          </h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-3 right-3 font-display text-8xl font-extrabold text-foreground/5 transition-colors group-hover:text-primary/15"
                >
                  {i + 1}
                </span>
                <span className="grid size-11 place-items-center rounded-lg border border-primary/30 bg-primary/10">
                  <s.icon className="size-5 text-primary" aria-hidden="true" />
                </span>
                <h3 className="mt-6 font-display text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t border-border">
          <div className="mx-auto max-w-6xl px-4 py-20">
            <p className={EYEBROW}>What you can check</p>
            <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Anything that lands in your inbox.
            </h2>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {CHECKS.map((c) => (
                <div key={c.title} className="hud-corners min-w-0 rounded-xl border border-border bg-card p-6">
                  <c.icon className="size-6 text-primary" aria-hidden="true" />
                  <h3 className="mt-4 font-display text-xl font-bold">{c.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{c.text}</p>
                  <p className="mt-5 truncate rounded-md border border-border bg-background/60 px-3 py-2 font-mono text-xs text-muted-foreground">
                    <span className="text-risk-high">›</span> {c.sample}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20">
          <div className="relative grid items-center gap-8 overflow-hidden rounded-2xl border border-primary/30 bg-card p-8 sm:p-12 md:grid-cols-[minmax(0,1fr)_auto]">
            <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-60" />
            <div className="relative">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">
                Not sure about a message? <span className="text-gradient">Check it now.</span>
              </h2>
              <p className="mt-4 max-w-lg text-muted-foreground">
                It takes a few seconds, and it could save you from sharing something you should not.
              </p>
              <Button asChild size="lg" className="glow-primary mt-7 h-12 rounded-full px-7 text-base">
                <Link to={cta}>
                  {user ? "Open the scanner" : "Start scanning free"}
                  <ArrowRight />
                </Link>
              </Button>
            </div>
            <ShieldRadar className="relative hidden w-56 md:block" />
          </div>
        </section>
      </main>
      <footer className="border-t border-border py-8 text-center text-xs text-muted-foreground">
        ScamShield gives an indicative risk score to support your judgement — it is not a guarantee.
      </footer>
    </div>
  );
}
