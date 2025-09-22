import { describe, expect, it } from "vitest";
import { parseQuickTask } from "@/lib/time-parser";

const baseDate = new Date("2024-05-20T00:00:00.000Z");

describe("parseQuickTask", () => {
  it("parses full instruction string", () => {
    const parsed = parseQuickTask("2:30 p review lecture 45m #BIOL112 @UNI !P", baseDate);
    expect(parsed.title).toBe("review lecture");
    expect(parsed.durationMin).toBe(45);
    expect(parsed.tags).toContain("BIOL112");
    expect(parsed.context).toBe("UNI");
    expect(parsed.bucket).toBe("PRIORITY");
    expect(parsed.start?.getHours()).toBe(14);
    expect(parsed.start?.getMinutes()).toBe(30);
  });

  it("handles 24-hour time", () => {
    const parsed = parseQuickTask("18:15 prep", baseDate);
    expect(parsed.start?.getHours()).toBe(18);
    expect(parsed.start?.getMinutes()).toBe(15);
    expect(parsed.title).toBe("prep");
  });

  it("collects tags and energy", () => {
    const parsed = parseQuickTask("write summary ^H #focus", baseDate);
    expect(parsed.energy).toBe("HIGH");
    expect(parsed.tags).toEqual(["focus"]);
  });
});
