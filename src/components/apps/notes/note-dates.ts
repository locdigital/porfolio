import { NOTES_TIME_ZONE } from "../../../data/notes";

const DAY_MS = 86_400_000;

const dayParts = new Intl.DateTimeFormat("en-GB", {
  timeZone: NOTES_TIME_ZONE,
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: NOTES_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const weekdayFormat = new Intl.DateTimeFormat("en-GB", { timeZone: NOTES_TIME_ZONE, weekday: "long" });
const shortDateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: NOTES_TIME_ZONE,
  day: "numeric",
  month: "numeric",
  year: "2-digit",
});
const longDateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: NOTES_TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
});
const monthFormat = new Intl.DateTimeFormat("en-GB", { timeZone: NOTES_TIME_ZONE, month: "long" });

/** Calendar day in the notes time zone, as a UTC-midnight timestamp, plus its year. */
function calendarDay(time: number): { day: number; year: number } {
  const parts = Object.fromEntries(dayParts.formatToParts(time).map((p) => [p.type, p.value]));
  const year = Number(parts.year);
  return { day: Date.UTC(year, Number(parts.month) - 1, Number(parts.day)), year };
}

function daysBetween(time: number, now: number): number {
  return Math.round((calendarDay(now).day - calendarDay(time).day) / DAY_MS);
}

/** Section a note falls under in the list and gallery, the way Notes groups them. */
export function getDateGroup(time: number, now: number): string {
  const days = daysBetween(time, now);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days <= 7) return "Previous 7 Days";
  if (days <= 30) return "Previous 30 Days";
  const { year } = calendarDay(time);
  return year === calendarDay(now).year ? monthFormat.format(time) : String(year);
}

/** "17:52" (or "Today" for a day-only date), "Yesterday", "Sunday" or "22/11/26". */
export function formatListDate(time: number, now: number, dateOnly = false): string {
  const days = daysBetween(time, now);
  if (days <= 0) return dateOnly ? "Today" : timeFormat.format(time);
  if (days === 1) return "Yesterday";
  if (days < 7) return weekdayFormat.format(time);
  return shortDateFormat.format(time);
}

/** "8 December 2026 at 17:52", or "8 December 2026" for a day-only date. */
export function formatFullDate(time: number, dateOnly = false): string {
  const day = longDateFormat.format(time);
  return dateOnly ? day : `${day} at ${timeFormat.format(time)}`;
}
