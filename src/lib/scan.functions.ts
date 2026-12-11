import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  MAX_CONTENT_LENGTH,
  analyzeWithRules,
  combineScores,
  fallbackRecommendations,
  riskLevel,
  type Indicator,
} from "./scam-rules";
import type { ScanResult } from "./scan-types";
import { analyzeWithAi } from "./scan-ai.server";

const inputSchema = z.object({
  content: z.string().trim().min(3).max(MAX_CONTENT_LENGTH),
  contentType: z.enum(["message", "email", "url"]),
});

export const analyzeContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => inputSchema.parse(d))
  .handler(async ({ data }): Promise<ScanResult> => {
    const rules = analyzeWithRules(data.content);
    const ai = await analyzeWithAi(data.content, data.contentType, rules.indicators);

    const riskScore = combineScores(rules.score, ai ? ai.risk_score : null);
    const level = riskLevel(riskScore);

    const indicators: Indicator[] = [...rules.indicators];
    for (const ind of ai?.indicators ?? []) {
      if (!indicators.some((i) => i.title.toLowerCase() === ind.title.toLowerCase())) {
        indicators.push(ind);
      }
    }
    const lower = data.content.toLowerCase();
    const suspiciousPhrases = Array.from(
      new Set([
        ...rules.phrases,
        ...(ai?.suspicious_phrases ?? []).filter((p) => p.trim() && lower.includes(p.toLowerCase())),
      ]),
    ).slice(0, 20);
    const recommendations =
      ai && ai.recommendations.length > 0 ? ai.recommendations : fallbackRecommendations(level);
    const summary =
      ai?.summary ??
      (indicators.length > 0
        ? `Automatic checks found ${indicators.length} warning sign${indicators.length === 1 ? "" : "s"} in this content.`
        : "Automatic checks found no common scam signs in this content.");

    // Nothing is stored online: the browser keeps the history (src/lib/scan-store.ts).
    return {
      id: crypto.randomUUID(),
      content: data.content,
      contentType: data.contentType,
      riskScore,
      riskLevel: level,
      summary,
      indicators: indicators.slice(0, 10),
      suspiciousPhrases,
      recommendations,
      aiUsed: ai !== null,
      createdAt: new Date().toISOString(),
    };
  });
