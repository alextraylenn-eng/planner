import { format, parseISO, startOfDay, addMinutes, setHours, setMinutes } from "date-fns";

export const DAY_FORMAT = "yyyy-MM-dd";

export function dayKey(date: Date) {
  return format(startOfDay(date), DAY_FORMAT);
}

export function parseDay(value?: string | null) {
  if (!value) return startOfDay(new Date());
  try {
    return startOfDay(parseISO(value));
  } catch (error) {
    return startOfDay(new Date());
  }
}

export function formatTime(date: Date | null | undefined) {
  if (!date) return "";
  return format(date, "HH:mm");
}

export function toDateWithTime(base: Date, time: string) {
  const [hours = "0", minutes = "0"] = time.split(":");
  return setMinutes(setHours(base, Number(hours)), Number(minutes));
}

export function addDuration(start: Date, durationMin?: number | null) {
  if (!durationMin) return null;
  return addMinutes(start, durationMin);
}
