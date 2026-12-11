<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Scam scoring rules, risk-level thresholds and score blending live in `src/lib/scam-rules.ts` (pure, client-safe) with tests in `src/test/scam-rules.test.ts`. Why: one tested source for the scoring logic.
- AI analysis runs only in `src/lib/scan-ai.server.ts`, called from the auth-protected `analyzeContent` server function; it must fall back to the rule result when the AI call fails. Why: scans must never fail or spend AI usage for signed-out callers.
- Scan history is stored only in the browser's localStorage, one list per user id, through `src/lib/scan-store.ts` (tests in `src/test/scan-store.test.ts`); `src/lib/scan-queries.ts` reads it and `analyzeContent` never writes scans to the database; all signed-in pages live under `src/routes/_authenticated/`. Why: the user chose on-device history over online storage.
- One auth listener only, in `src/routes/__root.tsx`, exposed through `useSessionUser()`. Why: avoids competing subscribers.
- Single dark theme: tokens in `:root` of `src/styles.css`; risk colours are `risk-low|medium|high`. Why: no light mode is designed.
- Decorative look (grid, glass, HUD corners, gradient text, animations) is defined as `@utility` classes and `--animate-*` tokens in `src/styles.css`; shared visuals are `Backdrop`/`ShieldRadar` (`src/components/backdrop.tsx`) and `RiskGauge` (`src/components/risk-gauge.tsx`). Why: pages reuse one visual language instead of ad-hoc styles.
- Usernames live in `public.profiles` (created by the `handle_new_user` signup trigger from sign-up metadata) and are a display handle only, never a credential; the format rule is `src/lib/username.ts` and must match the table's CHECK. Why: sign-in stays email-based so emails are never looked up by username.
- Sign-in is email/password only via `supabase.auth` in `src/routes/auth.tsx`, with recovery at the public `/reset-password` route; no OAuth broker calls. Why: the user removed social sign-in.
- Demo history entries come from `generateDemoScans` in `src/lib/demo-scans.ts`, which scores made-up sample texts with the real rule checks. Why: demo data must never show scores the detector would not produce.
