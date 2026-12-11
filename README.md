# ScamShield AI

ABSTRACT

ScamShield – AI-Powered Scam Detection Platform

The rapid growth of digital communication, online banking, and internet-based transactions has led to an increase in cyber scams, phishing attacks, fraudulent messages, and malicious URLs. Many individuals struggle to distinguish between genuine communications and fraudulent activities, making them vulnerable to financial losses and privacy breaches.

ScamShield is an AI-powered scam detection platform designed to identify potentially fraudulent messages, emails, and suspicious URLs. The system analyzes user-submitted content using a combination of rule-based detection techniques and Artificial Intelligence (AI) to identify common scam indicators, including suspicious keywords, urgent payment requests, fake account verification messages, OTP requests, and deceptive links.

The platform generates an indicative risk score ranging from 0 to 100 and classifies the analyzed content into Low, Medium, or High risk categories. It also highlights suspicious phrases, provides understandable explanations, and recommends appropriate safety measures to help users make informed decisions. The system incorporates a user-friendly web interface, backend processing, and a database to maintain scan history and display analysis statistics.

ScamShield aims to improve digital awareness, strengthen cybersecurity practices, and reduce the risk of online fraud by providing accessible and understandable scam detection assistance. The proposed platform serves as a proactive cybersecurity awareness solution, helping users follow the principle: "Detect Before You Trust."

Keywords: Artificial Intelligence, Cybersecurity, Scam Detection, Phishing Detection, Fraud Prevention, URL Analysis, Risk Assessment, Digital Safety.

## Run locally with Ollama

ScamShield uses Ollama running on your own computer for AI analysis. No AI API key is needed. Install [Ollama for Windows](https://ollama.com/download/windows), open a new PowerShell window, and run:

```powershell
ollama --version
ollama pull qwen2.5:3b
```

Then, from the project folder, start ScamShield:

```powershell
npm install
npm run dev
```

Open the local address printed by Vite. Keep Ollama running while you scan. The default model is `qwen2.5:3b`; to choose another installed model, set `OLLAMA_MODEL`. The server connects to `http://127.0.0.1:11434` by default; set `OLLAMA_BASE_URL` only if Ollama is listening elsewhere. If Ollama is unavailable, ScamShield still returns its rule-based analysis.

## Deploy with GitHub and Vercel

The app uses local Ollama when `GEMINI_API_KEY` is not set. A Vercel deployment cannot access Ollama running on your PC, so configure Gemini in Vercel to keep AI analysis enabled after deployment:

1. Push the project to a GitHub repository. `.env` is ignored by Git; do not commit API keys.
2. Import the repository in Vercel. The Vercel build preset is configured in `vite.config.ts`.
3. Add these environment variables in the Vercel project settings:
   - `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `GEMINI_API_KEY` (server-side only; do not use a `VITE_` prefix)
   - Optionally `GEMINI_MODEL`; the default is `gemini-3.5-flash-lite`.
4. Redeploy after saving the variables.

When `GEMINI_API_KEY` is configured, the server uses Gemini. Without it, the app uses local Ollama; on Vercel, that local service is unavailable and scans fall back to rule-based analysis. Never commit the Gemini key or paste it into chat.
