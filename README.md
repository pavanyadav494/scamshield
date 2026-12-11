# ScamShield AI

ABSTRACT

ScamShield – AI-Powered Scam Detection Platform

The rapid growth of digital communication, online banking, and internet-based transactions has led to an increase in cyber scams, phishing attacks, fraudulent messages, and malicious URLs. Many individuals struggle to distinguish between genuine communications and fraudulent activities, making them vulnerable to financial losses and privacy breaches.

ScamShield is an AI-powered scam detection platform designed to identify potentially fraudulent messages, emails, and suspicious URLs. The system analyzes user-submitted content using a combination of rule-based detection techniques and Artificial Intelligence (AI) to identify common scam indicators, including suspicious keywords, urgent payment requests, fake account verification messages, OTP requests, and deceptive links.

The platform generates an indicative risk score ranging from 0 to 100 and classifies the analyzed content into Low, Medium, or High risk categories. It also highlights suspicious phrases, provides understandable explanations, and recommends appropriate safety measures to help users make informed decisions. The system incorporates a user-friendly web interface, backend processing, and a database to maintain scan history and display analysis statistics.

ScamShield aims to improve digital awareness, strengthen cybersecurity practices, and reduce the risk of online fraud by providing accessible and understandable scam detection assistance. The proposed platform serves as a proactive cybersecurity awareness solution, helping users follow the principle: "Detect Before You Trust."

Keywords: Artificial Intelligence, Cybersecurity, Scam Detection, Phishing Detection, Fraud Prevention, URL Analysis, Risk Assessment, Digital Safety.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

### Gemini AI analysis

ScamShield uses Google's hosted Gemini API for AI analysis:

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey).
2. Add `GEMINI_API_KEY` as an environment variable in Vercel's project settings. Keep it server-side; do not use a `VITE_` prefix or commit the key.
3. Optionally set `GEMINI_MODEL`; the default is `gemini-3.5-flash-lite`.
4. Redeploy the Vercel project so the server function receives the new environment variable.

For local development in PowerShell, set `$env:GEMINI_API_KEY="your-key"` before running `npm run dev`. Do not add a `VITE_` prefix or commit the key. If the key is missing or Gemini is unavailable, scans continue using the rule-based detector.
