import { describe, expect, it } from "vitest";
import { isValidUsername } from "@/lib/username";

describe("username rule", () => {
  it("accepts 3–20 letters, numbers and underscores", () => {
    expect(isValidUsername("pavan_01")).toBe(true);
    expect(isValidUsername("abc")).toBe(true);
    expect(isValidUsername("a".repeat(20))).toBe(true);
  });

  it("rejects names that are too short, too long or use other characters", () => {
    expect(isValidUsername("ab")).toBe(false);
    expect(isValidUsername("a".repeat(21))).toBe(false);
    expect(isValidUsername("pavan yadav")).toBe(false);
    expect(isValidUsername("pavan@mail.com")).toBe(false);
  });
});
