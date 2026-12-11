import { describe, expect, it } from "vitest";
import { analyzeWithRules, combineScores, riskLevel, splitByPhrases } from "@/lib/scam-rules";

describe("risk classification", () => {
  it("classifies scores into Low, Medium and High", () => {
    expect(riskLevel(0)).toBe("low");
    expect(riskLevel(33)).toBe("low");
    expect(riskLevel(34)).toBe("medium");
    expect(riskLevel(66)).toBe("medium");
    expect(riskLevel(67)).toBe("high");
    expect(riskLevel(100)).toBe("high");
  });

  it("keeps the combined score between 0 and 100", () => {
    expect(combineScores(80, null)).toBe(80);
    expect(combineScores(50, 100)).toBe(80);
    expect(combineScores(100, 100)).toBe(100);
    expect(combineScores(0, 0)).toBe(0);
  });
});

describe("rule-based detection", () => {
  it("flags urgency, account verification, OTP requests and deceptive links as high risk", () => {
    const r = analyzeWithRules(
      "URGENT: Your bank account has been suspended. Verify your account immediately at http://192.168.4.20/login and share the OTP you receive.",
    );
    const titles = r.indicators.map((i) => i.title);
    expect(titles).toContain("Urgency or pressure");
    expect(titles).toContain("Account verification scare");
    expect(titles).toContain("Request for OTP or secret codes");
    expect(titles).toContain("Link uses a raw IP address");
    expect(riskLevel(r.score)).toBe("high");
    expect(r.score).toBeLessThanOrEqual(100);
  });

  it("flags payment requests and brand look-alike links", () => {
    const r = analyzeWithRules(
      "Pay now the processing fee at paypal-secure-login.xyz to release your parcel",
    );
    const titles = r.indicators.map((i) => i.title);
    expect(titles).toContain("Payment or money request");
    expect(titles).toContain("Impersonates a known brand");
  });

  it("detects defanged links without losing their original text", () => {
    const r = analyzeWithRules("Check this link: http://bank-kyc-update[.]xyz/login");
    const titles = r.indicators.map((i) => i.title);
    expect(titles).toContain("Link is not secure (http)");
    expect(titles).toContain("Unusual website ending");
    expect(r.phrases).toContain("http://bank-kyc-update[.]xyz/login");
    expect(riskLevel(r.score)).toBe("medium");
  });

  it("recognizes defanged links without a scheme and hxxp links", () => {
    const noScheme = analyzeWithRules("bank-kyc-update[.]xyz/login");
    const hxxp = analyzeWithRules("hxxp://paypa1-secure-login[.]top/verify");

    expect(noScheme.indicators.map((i) => i.title)).toContain("Unusual website ending");
    expect(hxxp.indicators.map((i) => i.title)).toContain("Link is not secure (http)");
    expect(hxxp.indicators.map((i) => i.title)).toContain("Unusual website ending");
  });

  it("detects different scam signals in message and email content", () => {
    const message = analyzeWithRules(
      "URGENT: Your SBI account will be blocked today. Update your KYC immediately at http://sbi-kyc-update.xyz/login and share the OTP sent to your phone.",
    );
    const email = analyzeWithRules(
      "Subject: Congratulations! You have won $50,000\n\nDear winner, to claim your prize pay the processing fee of $200 via gift cards within 24 hours. Reply with your card details.",
    );

    expect(message.indicators.map((i) => i.title)).toContain("Request for OTP or secret codes");
    expect(message.indicators.map((i) => i.title)).toContain("Account verification scare");
    expect(email.indicators.map((i) => i.title)).toContain("Prize, lottery or reward bait");
    expect(email.indicators.map((i) => i.title)).toContain("Payment or money request");
    expect(riskLevel(message.score)).toBe("high");
    expect(riskLevel(email.score)).toBe("high");
  });

  it("scores an ordinary message as low risk", () => {
    const r = analyzeWithRules(
      "Hey, are we still on for lunch tomorrow at 1? See you at https://www.google.com/maps",
    );
    expect(r.score).toBe(0);
    expect(riskLevel(r.score)).toBe("low");
  });

  it("marks suspicious phrases for highlighting", () => {
    const parts = splitByPhrases("Share the OTP now", ["OTP"]);
    expect(parts).toEqual([
      { text: "Share the ", hit: false },
      { text: "OTP", hit: true },
      { text: " now", hit: false },
    ]);
  });
});
