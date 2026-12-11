import type { ContentType, Indicator, RiskLevel } from "./scam-rules";

export interface ScanResult {
  id: string;
  content: string;
  contentType: ContentType;
  riskScore: number;
  riskLevel: RiskLevel;
  summary: string;
  indicators: Indicator[];
  suspiciousPhrases: string[];
  recommendations: string[];
  aiUsed: boolean;
  createdAt: string;
}
