/**
 * Day arithmetic for the requirement engine. A "day" is a whole UTC day counted from 1970-01-01,
 * so the engine never touches time zones or clocks.
 */
const MS_PER_DAY = 86_400_000;

export function dayFromIso(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / MS_PER_DAY);
}

export function isoFromDay(day: number): string {
  return new Date(day * MS_PER_DAY).toISOString().slice(0, 10);
}

/** The demo date: DEMO_TODAY (YYYY-MM-DD) when set, otherwise today in UTC. */
export function demoToday(env: string | undefined = process.env.DEMO_TODAY): number {
  if (env && /^\d{4}-\d{2}-\d{2}$/.test(env)) return dayFromIso(env);
  return Math.floor(Date.now() / MS_PER_DAY);
}

const FORMAT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** "Jan 5, 2027" */
export function formatDay(day: number): string {
  return FORMAT.format(new Date(day * MS_PER_DAY));
}

/** The same calendar date `years` later (Feb 29 falls back to Feb 28). */
export function addYears(day: number, years: number): number {
  const d = new Date(day * MS_PER_DAY);
  const y = d.getUTCFullYear() + years;
  const m = d.getUTCMonth();
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return Math.floor(Date.UTC(y, m, Math.min(d.getUTCDate(), lastDay)) / MS_PER_DAY);
}
