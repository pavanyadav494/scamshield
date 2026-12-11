import { beforeEach, describe, expect, it } from "vitest";
import { generateDemoScans } from "@/lib/demo-scans";
import { riskLevel } from "@/lib/scam-rules";
import { MAX_STORED_SCANS, addScans, countByLevel, deleteScan, loadScans, saveScan } from "@/lib/scan-store";
import type { ScanResult } from "@/lib/scan-types";

function scan(id: string, riskLevel: ScanResult["riskLevel"] = "low"): ScanResult {
  return {
    id,
    content: `content ${id}`,
    contentType: "message",
    riskScore: 10,
    riskLevel,
    summary: "s",
    indicators: [{ title: "t", explanation: "e" }],
    suspiciousPhrases: ["p"],
    recommendations: ["r"],
    aiUsed: false,
    createdAt: "2026-12-11T00:00:00.000Z",
  };
}

describe("browser scan history", () => {
  beforeEach(() => window.localStorage.clear());

  it("keeps saved scans in the browser, newest first", () => {
    saveScan("u1", scan("a"));
    saveScan("u1", scan("b"));
    expect(loadScans("u1").map((s) => s.id)).toEqual(["b", "a"]);
    expect(loadScans("u1")[1]).toEqual(scan("a"));
  });

  it("keeps each user's history separate", () => {
    saveScan("u1", scan("a"));
    expect(loadScans("u2")).toEqual([]);
  });

  it("deletes a single scan", () => {
    saveScan("u1", scan("a"));
    saveScan("u1", scan("b"));
    deleteScan("u1", "a");
    expect(loadScans("u1").map((s) => s.id)).toEqual(["b"]);
  });

  it("keeps only the newest scans up to the limit", () => {
    for (let i = 0; i <= MAX_STORED_SCANS; i++) saveScan("u1", scan(`s${i}`));
    const stored = loadScans("u1");
    expect(stored).toHaveLength(MAX_STORED_SCANS);
    expect(stored[0]?.id).toBe(`s${MAX_STORED_SCANS}`);
    expect(stored.some((s) => s.id === "s0")).toBe(false);
  });

  it("counts scans per risk level", () => {
    expect(countByLevel([scan("a", "high"), scan("b", "high"), scan("c", "low")])).toEqual({
      total: 3,
      low: 1,
      medium: 0,
      high: 2,
    });
  });

  it("ignores unreadable stored data", () => {
    window.localStorage.setItem("scamshield:scans:u1", "not json");
    expect(loadScans("u1")).toEqual([]);
  });

  it("adds demo scans with scores from the real checks, dated within the last 14 days", () => {
    const now = Date.parse("2026-12-11T00:00:00.000Z");
    const demo = generateDemoScans(8, now);
    expect(demo).toHaveLength(8);
    expect(new Set(demo.map((s) => s.content)).size).toBe(8);
    for (const s of demo) {
      expect(s.riskLevel).toBe(riskLevel(s.riskScore));
      const age = now - Date.parse(s.createdAt);
      expect(age).toBeGreaterThanOrEqual(0);
      expect(age).toBeLessThanOrEqual(14 * 24 * 60 * 60 * 1000);
    }
    addScans("u1", demo);
    expect(loadScans("u1")).toEqual(demo);
  });
});
