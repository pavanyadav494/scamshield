import type { ContentType, Indicator, RiskLevel } from "./scam-rules";
import type { ScanResult } from "./scan-types";

// Scan history lives in this browser only, one list per signed-in user.
export const MAX_STORED_SCANS = 100;

const LEVELS: readonly string[] = ["low", "medium", "high"];
const TYPES: readonly string[] = ["message", "email", "url"];

function keyFor(userId: string): string {
  return `scamshield:scans:${userId}`;
}

function strings(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}

function indicatorList(v: unknown): Indicator[] {
  if (!Array.isArray(v)) return [];
  const out: Indicator[] = [];
  for (const item of v) {
    if (item && typeof item === "object" && "title" in item && "explanation" in item) {
      out.push({ title: String(item.title), explanation: String(item.explanation) });
    }
  }
  return out;
}

function parseScan(v: unknown): ScanResult | null {
  if (!v || typeof v !== "object") return null;
  const r = v as Record<string, unknown>;
  const id = r["id"];
  const content = r["content"];
  const contentType = r["contentType"];
  const riskScore = r["riskScore"];
  const level = r["riskLevel"];
  const createdAt = r["createdAt"];
  if (
    typeof id !== "string" ||
    typeof content !== "string" ||
    typeof contentType !== "string" ||
    !TYPES.includes(contentType) ||
    typeof riskScore !== "number" ||
    typeof level !== "string" ||
    !LEVELS.includes(level) ||
    typeof createdAt !== "string"
  ) {
    return null;
  }
  return {
    id,
    content,
    contentType: contentType as ContentType,
    riskScore,
    riskLevel: level as RiskLevel,
    summary: typeof r["summary"] === "string" ? r["summary"] : "",
    indicators: indicatorList(r["indicators"]),
    suspiciousPhrases: strings(r["suspiciousPhrases"]),
    recommendations: strings(r["recommendations"]),
    aiUsed: r["aiUsed"] === true,
    createdAt,
  };
}

/** Newest first. Returns an empty list when nothing is stored or the stored data is unreadable. */
export function loadScans(userId: string): ScanResult[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(keyFor(userId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(parseScan).filter((s): s is ScanResult => s !== null);
  } catch {
    return [];
  }
}

function writeScans(userId: string, scans: ScanResult[]): void {
  window.localStorage.setItem(keyFor(userId), JSON.stringify(scans));
}

/** Adds a scan to the top of the user's list, keeping only the newest MAX_STORED_SCANS. */
export function saveScan(userId: string, scan: ScanResult): void {
  const rest = loadScans(userId).filter((s) => s.id !== scan.id);
  writeScans(userId, [scan, ...rest].slice(0, MAX_STORED_SCANS));
}

/** Merges several scans into the user's list, newest first, keeping only the newest MAX_STORED_SCANS. */
export function addScans(userId: string, scans: ScanResult[]): void {
  const ids = new Set(scans.map((s) => s.id));
  const merged = [...scans, ...loadScans(userId).filter((s) => !ids.has(s.id))];
  merged.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  writeScans(userId, merged.slice(0, MAX_STORED_SCANS));
}

export function deleteScan(userId: string, id: string): void {
  writeScans(
    userId,
    loadScans(userId).filter((s) => s.id !== id),
  );
}

export function countByLevel(scans: ScanResult[]) {
  const counts = { total: scans.length, low: 0, medium: 0, high: 0 };
  for (const s of scans) counts[s.riskLevel] += 1;
  return counts;
}
