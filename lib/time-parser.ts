import { set } from "date-fns";
import type { BucketValue, ContextValue, EnergyValue } from "./types";

export interface QuickTaskParseResult {
  title: string;
  start: Date | null;
  durationMin: number | null;
  bucket?: BucketValue;
  context?: ContextValue | null;
  energy?: EnergyValue | null;
  tags: string[];
}

const CONTEXT_TOKEN_MAP: Record<string, ContextValue> = {
  ANYWHERE: "ANYWHERE",
  HOME: "HOME",
  UNI: "UNI",
  ERRANDS: "ERRANDS",
  COMPUTER: "COMPUTER",
  PHONE: "PHONE",
};

const ENERGY_TOKEN_MAP: Record<string, EnergyValue> = {
  L: "LOW",
  LOW: "LOW",
  M: "MEDIUM",
  MEDIUM: "MEDIUM",
  H: "HIGH",
  HIGH: "HIGH",
};

function normalizeBucket(flag: string): BucketValue | undefined {
  const normalized = flag.toUpperCase();
  if (normalized === "P" || normalized === "PRIORITY") return "PRIORITY";
  if (normalized === "SC" || normalized === "SHOULD" || normalized === "SHOULD_COULD") return "SHOULD_COULD";
  return undefined;
}

export function parseQuickTask(input: string, day: Date): QuickTaskParseResult {
  const tokens = input.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return {
      title: "",
      start: null,
      durationMin: null,
      tags: [],
    };
  }

  let index = 0;
  let start: Date | null | undefined;
  let durationMin: number | null | undefined;
  let bucket: BucketValue | undefined;
  let context: ContextValue | null | undefined;
  let energy: EnergyValue | null | undefined;
  const tags: string[] = [];
  const titleParts: string[] = [];

  const timeToken = tokens[index];
  const timeMatch = timeToken?.match(/^(\d{1,2})(:(\d{2}))?(am|pm)?$/i);
  if (timeMatch) {
    index++;
    let hours = Number(timeMatch[1]);
    const minutes = Number(timeMatch[3] ?? "0");
    let meridiem: "am" | "pm" | null = null;
    const suffix = timeMatch[4]?.toLowerCase();
    if (suffix === "am" || suffix === "pm") {
      meridiem = suffix;
    }
    const nextToken = tokens[index]?.toLowerCase();
    if (!meridiem && nextToken && (nextToken === "a" || nextToken === "am" || nextToken === "p" || nextToken === "pm")) {
      meridiem = nextToken.startsWith("p") ? "pm" : "am";
      index++;
    }
    if (meridiem === "pm" && hours < 12) {
      hours += 12;
    }
    if (meridiem === "am" && hours === 12) {
      hours = 0;
    }
    start = set(day, { hours, minutes, seconds: 0, milliseconds: 0 });
  }

  for (; index < tokens.length; index++) {
    const token = tokens[index];
    if (!token) continue;
    const lower = token.toLowerCase();
    if (lower.startsWith("#") && token.length > 1) {
      tags.push(token.slice(1));
      continue;
    }
    if (lower.startsWith("@") && token.length > 1) {
      const ctxKey = token.slice(1).toUpperCase();
      if (ctxKey in CONTEXT_TOKEN_MAP) {
        context = CONTEXT_TOKEN_MAP[ctxKey];
        continue;
      }
    }
    if (lower.startsWith("!")) {
      const flag = token.slice(1);
      const normalized = normalizeBucket(flag);
      if (normalized) {
        bucket = normalized;
        continue;
      }
      if (flag.toUpperCase() === "ON") {
        bucket = bucket ?? "PRIORITY";
        continue;
      }
    }
    const durationMatch = lower.match(/^(\d+)(m|min|mins)$/);
    if (durationMatch) {
      durationMin = Number(durationMatch[1]);
      continue;
    }
    if (lower.startsWith("^")) {
      const energyKey = token.slice(1).toUpperCase();
      if (energyKey in ENERGY_TOKEN_MAP) {
        energy = ENERGY_TOKEN_MAP[energyKey];
        continue;
      }
    }
    titleParts.push(token);
  }

  return {
    title: titleParts.join(" ").trim(),
    start: start ?? null,
    durationMin: durationMin ?? null,
    bucket,
    context: context ?? null,
    energy: energy ?? null,
    tags,
  };
}
