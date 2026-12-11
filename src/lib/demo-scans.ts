import { analyzeWithRules, fallbackRecommendations, riskLevel, type ContentType } from "./scam-rules";
import type { ScanResult } from "./scan-types";

// Made-up sample content for demos. Scores come from the real rule checks, not from fixed numbers.
const DEMO_POOL: { type: ContentType; text: string }[] = [
  {
    type: "message",
    text: "URGENT: Your SBI account will be blocked today. Update your KYC immediately at http://sbi-kyc-update.xyz/login and share the OTP sent to your phone.",
  },
  {
    type: "email",
    text: "Subject: Congratulations! You have won $50,000\n\nDear winner, to claim your prize pay the processing fee of $200 via gift cards within 24 hours. Reply with your card details.",
  },
  { type: "message", text: "Hi! Running 10 minutes late for dinner, see you at the restaurant." },
  { type: "url", text: "http://paypa1-secure-login.top/verify-account?id=88213" },
  { type: "url", text: "https://www.wikipedia.org/wiki/Phishing" },
  {
    type: "message",
    text: "Your parcel is on hold due to unpaid customs fee. Pay Rs 49 now at http://bit.ly/3xPost-fee or it will be returned today.",
  },
  {
    type: "email",
    text: "Subject: Team lunch on Friday\n\nHi all, we are booking a table for 12:30 on Friday. Please reply by Wednesday if you can join.",
  },
  {
    type: "message",
    text: "Dear customer, your electricity connection will be disconnected tonight at 9:30 pm. Call 9876500000 immediately and share your OTP to verify payment.",
  },
  {
    type: "email",
    text: "Subject: Work from home job offer\n\nEarn $500 per day with no experience. Limited seats! Send a registration fee and your bank account details to confirm your slot now.",
  },
  { type: "message", text: "Your order has shipped and will arrive on Tuesday. Thanks for shopping with us." },
  {
    type: "message",
    text: "Mum, I lost my phone, this is my new number. I need you to transfer money urgently, please send it right now and I will explain later.",
  },
  { type: "url", text: "http://192.168.44.12/netflix/billing/update-password.php" },
  {
    type: "email",
    text: "Subject: Account verification required\n\nWe detected unusual activity. Verify your account within 24 hours or it will be suspended. Click here: http://secure-verify-account.xyz and confirm your password.",
  },
  { type: "message", text: "Reminder: your dentist appointment is tomorrow at 4 pm. Reply YES to confirm." },
];

const DAY_MS = 24 * 60 * 60 * 1000;

/** Picks random samples and dates them randomly within the last 14 days, newest first. */
export function generateDemoScans(
  count: number,
  now: number = Date.now(),
  random: () => number = Math.random,
): ScanResult[] {
  const pool = [...DEMO_POOL];
  const out: ScanResult[] = [];
  while (out.length < count && pool.length > 0) {
    const [sample] = pool.splice(Math.floor(random() * pool.length), 1);
    if (!sample) break;
    const rules = analyzeWithRules(sample.text);
    const level = riskLevel(rules.score);
    const found = rules.indicators.length;
    out.push({
      id: crypto.randomUUID(),
      content: sample.text,
      contentType: sample.type,
      riskScore: rules.score,
      riskLevel: level,
      summary:
        found > 0
          ? `Automatic checks found ${found} warning sign${found === 1 ? "" : "s"} in this content.`
          : "Automatic checks found no common scam signs in this content.",
      indicators: rules.indicators.slice(0, 10),
      suspiciousPhrases: rules.phrases.slice(0, 20),
      recommendations: fallbackRecommendations(level),
      aiUsed: false,
      createdAt: new Date(now - Math.floor(random() * 14 * DAY_MS)).toISOString(),
    });
  }
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
