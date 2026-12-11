// Rule-based scam detection. Pure and client-safe: used by the server analysis and by tests.

export type RiskLevel = "low" | "medium" | "high";
export type ContentType = "message" | "email" | "url";

export interface Indicator {
  title: string;
  explanation: string;
}

export interface RuleResult {
  score: number;
  indicators: Indicator[];
  phrases: string[];
}

export const MAX_CONTENT_LENGTH = 5000;

/** 0–33 Low, 34–66 Medium, 67–100 High. */
export function riskLevel(score: number): RiskLevel {
  if (score >= 67) return "high";
  if (score >= 34) return "medium";
  return "low";
}

/** Blends the rule score with the AI score; rules alone when AI is unavailable. */
export function combineScores(ruleScore: number, aiScore: number | null): number {
  const raw = aiScore === null ? ruleScore : 0.4 * ruleScore + 0.6 * aiScore;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

interface TextRule {
  title: string;
  explanation: string;
  weight: number;
  pattern: RegExp;
}

const TEXT_RULES: TextRule[] = [
  {
    title: "Urgency or pressure",
    explanation: "Scammers rush you so you act before thinking or checking.",
    weight: 15,
    pattern:
      /\b(urgent(ly)?|immediately|act now|right away|final (notice|warning|reminder)|last chance|within \d+ ?(hours?|hrs?|minutes?|mins?|days?)|expires? (today|soon)|as soon as possible|asap)\b/gi,
  },
  {
    title: "Payment or money request",
    explanation: "Unexpected requests for money, fees or gift cards are a common fraud tactic.",
    weight: 20,
    pattern:
      /\b(send (the )?money|wire transfer|transfer (the )?(funds|money|amount)|processing fee|registration fee|pay (now|immediately|a fee|the fee)|gift ?cards?|bitcoin|crypto(currency)?|western union|upi (id|pin)|advance (fee|payment)|refundable deposit)\b/gi,
  },
  {
    title: "Account verification scare",
    explanation: "Fake warnings about a blocked or unverified account push you to a phishing page.",
    weight: 20,
    pattern:
      /\b(verify your (account|identity|details|information)|confirm your (account|identity|details)|update your (kyc|details|account|payment)|kyc (update|verification|expired|pending)|account (has been |is |will be )?(suspended|blocked|locked|restricted|deactivated|closed|on hold)|unusual (activity|sign[- ]?in)|suspicious (activity|login))\b/gi,
  },
  {
    title: "Request for OTP or secret codes",
    explanation: "No genuine bank or company asks you to share an OTP, PIN, CVV or password.",
    weight: 25,
    pattern:
      /\b(otp|one[- ]time (password|code|pin)|verification code|cvv|atm pin|\bpin (number|code)\b|share (your|the) (code|pin|password)|password|net ?banking (id|details)|card (number|details))\b/gi,
  },
  {
    title: "Prize, lottery or reward bait",
    explanation: "Winning something you never entered is almost always a scam.",
    weight: 15,
    pattern:
      /\b(you('ve| have)? won|winner|lottery|lucky draw|jackpot|claim your (prize|reward|gift|cashback)|free gift|cash ?back of|congratulations)\b/gi,
  },
  {
    title: "Threats or legal intimidation",
    explanation: "Threats of arrest, fines or legal action are used to scare victims into paying.",
    weight: 15,
    pattern:
      /\b(legal action|arrest(ed)? warrant|will be arrested|police (case|complaint)|court (notice|case)|penalty|fine of|lawsuit|digital arrest)\b/gi,
  },
  {
    title: "Too-good-to-be-true offer",
    explanation: "Easy money, guaranteed returns and work-from-home riches are classic lures.",
    weight: 15,
    pattern:
      /\b(guaranteed (returns?|profit|income)|earn (rs\.?|₹|\$)? ?\d[\d,]* ?(per|a|every) (day|week|hour)|double your (money|investment)|risk[- ]free (investment|profit)|work from home and earn|part[- ]time job offer)\b/gi,
  },
];

const URL_PATTERN =
  /((?:https?:\/\/|hxxps?:\/\/|www\.)[^\s<>"')]+|(?<![@\w.-])[a-z0-9-]+(?:(?:\.|\[\.\]|\(\.\)|\{\.\}|\[dot\])[a-z0-9-]+)*(?:\.|\[\.\]|\(\.\)|\{\.\}|\[dot\])[a-z]{2,63}(?:\/[^\s<>"')\]]*)?)/gi;

const SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "is.gd",
  "ow.ly",
  "cutt.ly",
  "rb.gy",
  "shorturl.at",
  "tiny.cc",
  "rebrand.ly",
  "buff.ly",
  "t.ly",
]);
const RISKY_TLDS = new Set([
  "xyz",
  "top",
  "click",
  "link",
  "tk",
  "ml",
  "cf",
  "gq",
  "ru",
  "online",
  "site",
  "live",
  "vip",
  "buzz",
  "cc",
]);
const BRANDS = [
  "paypal",
  "amazon",
  "netflix",
  "apple",
  "microsoft",
  "google",
  "facebook",
  "instagram",
  "whatsapp",
  "sbi",
  "hdfc",
  "icici",
  "paytm",
  "phonepe",
  "flipkart",
];

function analyzeUrl(raw: string): Indicator[] {
  const found: Indicator[] = [];
  const normalized = raw
    .replace(/^hxxps?:/i, (scheme) => (scheme.toLowerCase() === "hxxps:" ? "https:" : "http:"))
    .replace(/\s*(?:\[\.\]|\(\.\)|\{\.\}|\[dot\]|\(dot\)|\{dot\})\s*/gi, ".");
  const hasScheme = /^https?:\/\//i.test(normalized);
  let url: URL;
  try {
    url = new URL(hasScheme ? normalized : `http://${normalized}`);
  } catch {
    return found;
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const labels = host.split(".");
  const tld = labels[labels.length - 1] ?? "";
  const sld = labels[labels.length - 2] ?? "";

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    found.push({
      title: "Link uses a raw IP address",
      explanation: `"${host}" is a number instead of a real website name, which legitimate services rarely use.`,
    });
  }
  if (SHORTENERS.has(host)) {
    found.push({
      title: "Shortened link",
      explanation: `"${host}" hides the real destination, a common way to disguise malicious pages.`,
    });
  }
  if (hasScheme && url.protocol === "http:") {
    found.push({
      title: "Link is not secure (http)",
      explanation: "The link does not use https, so anything you enter can be intercepted.",
    });
  }
  if (RISKY_TLDS.has(tld)) {
    found.push({
      title: "Unusual website ending",
      explanation: `Addresses ending in ".${tld}" are frequently used for throwaway scam sites.`,
    });
  }
  if (
    normalized
      .replace(/^https?:\/\//i, "")
      .split("/")[0]
      ?.includes("@")
  ) {
    found.push({
      title: "Deceptive '@' in link",
      explanation:
        "Text before '@' in a link is ignored by browsers and is used to fake a trusted name.",
    });
  }
  if (host.includes("xn--")) {
    found.push({
      title: "Look-alike characters in link",
      explanation: "The address uses special encoding that can imitate a trusted website's name.",
    });
  }
  const tokens = host.split(/[^a-z0-9]+/);
  const brand = BRANDS.find((b) => tokens.includes(b) && sld !== b);
  if (brand) {
    found.push({
      title: "Impersonates a known brand",
      explanation: `"${host}" contains "${brand}" but is not the official ${brand} website.`,
    });
  }
  if (labels.length >= 5 || (host.match(/-/g)?.length ?? 0) >= 3) {
    found.push({
      title: "Overly complex web address",
      explanation: "Long addresses with many dots or hyphens are used to hide the real site name.",
    });
  }
  return found;
}

const URL_WEIGHTS: Record<string, number> = {
  "Link uses a raw IP address": 25,
  "Shortened link": 15,
  "Link is not secure (http)": 15,
  "Unusual website ending": 20,
  "Deceptive '@' in link": 20,
  "Look-alike characters in link": 20,
  "Impersonates a known brand": 25,
  "Overly complex web address": 10,
};

export function extractUrls(content: string): string[] {
  return Array.from(new Set(content.match(URL_PATTERN) ?? [])).map((u) =>
    u.replace(/[.,;:!?]+$/, ""),
  );
}

export function analyzeWithRules(content: string): RuleResult {
  const indicators: Indicator[] = [];
  const phrases = new Set<string>();
  let score = 0;

  for (const rule of TEXT_RULES) {
    const matches = content.match(rule.pattern);
    if (!matches || matches.length === 0) continue;
    score += rule.weight;
    indicators.push({ title: rule.title, explanation: rule.explanation });
    for (const m of matches) phrases.add(m.trim());
  }

  const seenUrlTitles = new Set<string>();
  for (const url of extractUrls(content)) {
    const found = analyzeUrl(url);
    if (found.length > 0) phrases.add(url);
    for (const ind of found) {
      if (seenUrlTitles.has(ind.title)) continue;
      seenUrlTitles.add(ind.title);
      score += URL_WEIGHTS[ind.title] ?? 10;
      indicators.push(ind);
    }
  }

  return { score: Math.min(100, score), indicators, phrases: Array.from(phrases) };
}

export function fallbackRecommendations(level: RiskLevel): string[] {
  if (level === "high") {
    return [
      "Do not click any links, reply, or share personal details.",
      "Never share OTPs, PINs, passwords or card numbers with anyone.",
      "Contact the organisation directly using a number or website you already trust.",
      "Block the sender and report it to your bank or your national cybercrime helpline.",
    ];
  }
  if (level === "medium") {
    return [
      "Treat this with caution and do not act on it right away.",
      "Verify the sender through an official channel before clicking or paying.",
      "Check the web address carefully for misspellings before entering any details.",
    ];
  }
  return [
    "No strong scam signs were found, but stay alert.",
    "Only share personal or payment details on websites you opened yourself.",
  ];
}

export interface Segment {
  text: string;
  hit: boolean;
}

/** Splits content into plain and suspicious segments for highlighting. */
export function splitByPhrases(content: string, phrases: string[]): Segment[] {
  const cleaned = phrases
    .map((p) => p.trim())
    .filter((p) => p.length >= 2)
    .sort((a, b) => b.length - a.length);
  if (cleaned.length === 0) return [{ text: content, hit: false }];
  const pattern = new RegExp(
    `(${cleaned.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
    "gi",
  );
  return content
    .split(pattern)
    .filter((part) => part !== "")
    .map((part, i) => ({ text: part, hit: i % 2 === 1 }));
}
