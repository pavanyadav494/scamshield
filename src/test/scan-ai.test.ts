import { afterEach, describe, expect, it, vi } from "vitest";
import { analyzeWithAi } from "@/lib/scan-ai.server";

const validAnalysis = {
  risk_score: 82,
  summary: "This message asks for a payment using urgency.",
  indicators: [{ title: "Payment request", explanation: "It requests an unexpected payment." }],
  suspicious_phrases: ["pay now"],
  recommendations: ["Do not pay.", "Verify using an official contact method."],
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("AI analysis provider selection", () => {
  it("sends a structured request to the local Ollama API", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("OLLAMA_MODEL", "test-model");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          message: { content: JSON.stringify(validAnalysis) },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const result = await analyzeWithAi("Please pay now.", "message", []);

    expect(result).toEqual(validAnalysis);
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("http://127.0.0.1:11434/api/chat");
    expect(JSON.parse(String(init?.body))).toMatchObject({
      model: "test-model",
      stream: false,
      format: expect.objectContaining({ type: "object" }),
      messages: [
        expect.objectContaining({ role: "system" }),
        expect.objectContaining({ role: "user" }),
      ],
    });
  });

  it("uses Gemini when a server-side Gemini key is configured", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-secret");
    vi.stubEnv("GEMINI_MODEL", "test-model");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: JSON.stringify(validAnalysis) }] } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const result = await analyzeWithAi("Please pay now.", "message", []);

    expect(result).toEqual(validAnalysis);
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/test-model:generateContent",
    );
    expect(new Headers(init?.headers).get("x-goog-api-key")).toBe("test-secret");
    expect(JSON.parse(String(init?.body))).toMatchObject({
      systemInstruction: expect.any(Object),
      generationConfig: { responseMimeType: "application/json" },
      contents: [expect.objectContaining({ role: "user" })],
    });
  });

  it("falls back when Ollama is unavailable", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchMock = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));

    await expect(analyzeWithAi("Hello there.", "message", [])).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(errorLog).toHaveBeenCalledWith(
      "[scan] AI analysis failed, using rule-based result only",
      expect.any(Error),
    );
  });
});
