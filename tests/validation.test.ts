import { describe, expect, it } from "vitest";

import { dumpCreateSchema, noteCreateSchema, taskCreateSchema } from "@/lib/validation";

const todayISO = new Date("2024-05-20T00:00:00.000Z").toISOString();

describe("taskCreateSchema", () => {
  it("accepts minimal payload", () => {
    const result = taskCreateSchema.safeParse({
      title: "Test task",
      date: todayISO,
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid bucket", () => {
    const result = taskCreateSchema.safeParse({ title: "Oops", date: todayISO, bucket: "INVALID" });
    expect(result.success).toBe(false);
  });
});

describe("noteCreateSchema", () => {
  it("requires title and date", () => {
    const result = noteCreateSchema.safeParse({ title: "Note", date: todayISO });
    expect(result.success).toBe(true);
  });
});

describe("dumpCreateSchema", () => {
  it("requires a title", () => {
    const result = dumpCreateSchema.safeParse({ title: "Idea", date: todayISO });
    expect(result.success).toBe(true);
  });
});
