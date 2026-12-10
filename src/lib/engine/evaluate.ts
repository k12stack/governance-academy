/**
 * The requirement engine: a pure function from a trustee, their learning records and the rule
 * table to one status row per requirement. No clock, no I/O; the caller passes the "as of" day.
 *
 * Statuses follow the PRD: not yet applicable, in progress, due soon (30 days or less),
 * complete, exceeded (hour totals above the minimum), deficient (a due date passed unmet).
 */
import type { RequirementRule } from "@/lib/seed/rules";
import { addYears, dayFromIso, formatDay } from "./dates";

export type Status = "not_yet_applicable" | "in_progress" | "due_soon" | "complete" | "exceeded" | "deficient";

export const STATUS_LABEL: Record<Status, string> = {
  not_yet_applicable: "Not yet applicable",
  in_progress: "In progress",
  due_soon: "Due soon",
  complete: "Complete",
  exceeded: "Exceeded",
  deficient: "Deficient",
};

export const DUE_SOON_DAYS = 30;

/** Requirements measured as an hour total, where going past the minimum is worth showing. */
const HOUR_TOTAL_CODES = new Set(["ADDL_CE_FIRST", "ADDL_CE_ANNUAL"]);

/** Regular sessions are treated as ending June 1 of odd years (assumption A3). */
const SESSION_END_MONTH = 5; // June, zero-based

export type EngineTrustee = {
  /** First day in office (absolute day number). */
  startDay: number;
  isPresident: boolean;
};

export type EngineRecord = {
  id: string;
  creditCategory: string;
  hours: number;
  /** Day the credit was earned (absolute day number). */
  day: number;
};

export type RequirementResult = {
  code: string;
  rule: RequirementRule;
  status: Status;
  hoursEarned: number;
  hoursRequired: number;
  /** Start of the window the hours were counted in. */
  windowStart: number | null;
  dueDay: number | null;
  /** When the requirement was last met, if it was. */
  completedDay: number | null;
  nextStep: string;
  /** Records that counted toward this result. */
  recordIds: string[];
};

const round = (h: number) => Math.round(h * 100) / 100;
const hrs = (h: number) => `${round(h)} ${round(h) === 1 ? "hour" : "hours"}`;

function versionsOf(rules: RequirementRule[], code: string) {
  return rules.filter((r) => r.code === code).sort((a, b) => a.version - b.version);
}

/**
 * The version of a requirement in effect on a day, if any. Before the first version's date, a
 * continuing requirement is read with its first version; a new requirement has none.
 */
export function versionOn(rules: RequirementRule[], code: string, day: number): RequirementRule | undefined {
  const versions = versionsOf(rules, code);
  const found = versions.find(
    (r) => dayFromIso(r.effectiveFrom) <= day && (r.effectiveTo === null || day <= dayFromIso(r.effectiveTo)),
  );
  if (found) return found;
  const first = versions[0];
  return first && !first.newRequirement && day < dayFromIso(first.effectiveFrom) ? first : undefined;
}

function firstEffective(rules: RequirementRule[], code: string): number {
  return Math.min(...versionsOf(rules, code).map((r) => dayFromIso(r.effectiveFrom)));
}

function inWindow(records: EngineRecord[], category: string, from: number, to: number) {
  return records.filter((r) => r.creditCategory === category && r.day >= from && r.day < to);
}

const sum = (records: EngineRecord[]) => round(records.reduce((t, r) => t + r.hours, 0));

/** Status for a requirement with one window [from, due] and no repeat. */
function windowed(
  rule: RequirementRule,
  records: EngineRecord[],
  from: number,
  due: number,
  asOf: number,
): Omit<RequirementResult, "code" | "rule"> {
  // Credit earned after the due date still counts: it cures a deficiency.
  const counted = inWindow(records, rule.creditCategory, from, Number.MAX_SAFE_INTEGER).filter((r) => r.day <= asOf);
  const earned = sum(counted);
  const base = { hoursEarned: earned, hoursRequired: rule.minHours, windowStart: from, dueDay: due, recordIds: counted.map((r) => r.id) };
  if (earned >= rule.minHours) {
    const done = completionDay(counted, rule.minHours);
    const exceeded = HOUR_TOTAL_CODES.has(rule.code) && earned > rule.minHours;
    return {
      ...base,
      status: exceeded ? "exceeded" : "complete",
      completedDay: done,
      nextStep: exceeded
        ? `${hrs(earned)} earned, ${hrs(round(earned - rule.minHours))} over the minimum.`
        : `Met on ${formatDay(done)}.`,
    };
  }
  return { ...base, completedDay: null, ...openStatus(rule.minHours - earned, due, asOf) };
}

function openStatus(remaining: number, due: number, asOf: number): { status: Status; nextStep: string } {
  const need = hrs(round(remaining));
  if (asOf > due) return { status: "deficient", nextStep: `Was due ${formatDay(due)}. Complete ${need} to meet it.` };
  if (due - asOf <= DUE_SOON_DAYS) return { status: "due_soon", nextStep: `Complete ${need} by ${formatDay(due)}.` };
  return { status: "in_progress", nextStep: `Complete ${need} by ${formatDay(due)}.` };
}

/** Day the running total first reached the minimum. */
function completionDay(records: EngineRecord[], min: number): number {
  let total = 0;
  for (const r of [...records].sort((a, b) => a.day - b.day)) {
    total += r.hours;
    if (total >= min) return r.day;
  }
  return records[records.length - 1]?.day ?? 0;
}

function notYet(rule: RequirementRule, startsOn: number, why: string): Omit<RequirementResult, "code" | "rule"> {
  return {
    status: "not_yet_applicable",
    hoursEarned: 0,
    hoursRequired: rule.minHours,
    windowStart: startsOn,
    dueDay: null,
    completedDay: null,
    nextStep: `${why} Starts ${formatDay(startsOn)}.`,
    recordIds: [],
  };
}

function appliesTo(rule: RequirementRule, t: EngineTrustee, asOf: number): "yes" | "no" | { from: number } {
  const firstYear = asOf < addYears(t.startDay, 1);
  switch (rule.audience) {
    case "all":
      return "yes";
    case "first_year":
      return firstYear ? "yes" : "no";
    case "experienced":
      return firstYear ? { from: addYears(t.startDay, 1) } : "yes";
    case "board_president":
      return t.isPresident ? "yes" : "no";
  }
}

/** Evaluate one requirement code for one trustee. Returns null when it doesn't apply to them. */
export function evaluateRequirement(
  code: string,
  trustee: EngineTrustee,
  records: EngineRecord[],
  rules: RequirementRule[],
  asOf: number,
): RequirementResult | null {
  const any = versionsOf(rules, code);
  if (any.length === 0) return null;
  const latest = any[any.length - 1];
  const applies = appliesTo(latest, trustee, asOf);
  if (applies === "no") return null;
  if (typeof applies === "object") {
    return { code, rule: latest, ...notYet(latest, applies.from, "Begins after the first year in office.") };
  }
  const effective = firstEffective(rules, code);
  if (any[0].newRequirement && effective > asOf) {
    return { code, rule: any[0], ...notYet(any[0], effective, "New requirement.") };
  }

  const s = trustee.startDay;
  switch (latest.windowKind) {
    case "days_from_start":
    case "first_year": {
      const due = latest.windowKind === "first_year" ? addYears(s, 1) : s + (latest.windowDays ?? 0);
      const rule = versionOn(rules, code, due) ?? versionOn(rules, code, asOf) ?? latest;
      if (rule.newRequirement && dayFromIso(rule.effectiveFrom) > due) return null;
      return { code, rule, ...windowed(rule, records, s, due, asOf) };
    }

    case "annual_anniversary": {
      let a = s;
      while (addYears(a, 1) <= asOf) a = addYears(a, 1);
      const b = addYears(a, 1);
      const rule = versionOn(rules, code, b) ?? versionOn(rules, code, asOf) ?? latest;
      const current = inWindow(records, rule.creditCategory, a, b).filter((r) => r.day <= asOf);
      const earned = sum(current);
      const base = { hoursEarned: earned, hoursRequired: rule.minHours, windowStart: a, dueDay: b, recordIds: current.map((r) => r.id) };

      // The year that just closed counts as missed only if the requirement applied for all of it.
      const p = addYears(a, -1);
      const prevRule = p >= s ? versionOn(rules, code, p) : undefined;
      const prevMissed = prevRule !== undefined && sum(inWindow(records, rule.creditCategory, p, a)) < prevRule.minHours;

      if (earned >= rule.minHours) {
        const done = completionDay(current, rule.minHours);
        const exceeded = HOUR_TOTAL_CODES.has(code) && earned > rule.minHours;
        return {
          code,
          rule,
          ...base,
          status: exceeded ? "exceeded" : "complete",
          completedDay: done,
          nextStep: exceeded
            ? `${hrs(earned)} this year, ${hrs(round(earned - rule.minHours))} over the minimum. Next year starts ${formatDay(b)}.`
            : `Met on ${formatDay(done)} for this year. Next year starts ${formatDay(b)}.`,
        };
      }
      if (prevMissed) {
        return {
          code,
          rule,
          ...base,
          status: "deficient",
          completedDay: null,
          nextStep: `Not met for the year that ended ${formatDay(a)}. Complete ${hrs(round(rule.minHours - earned))} to catch up.`,
        };
      }
      return { code, rule, ...base, completedDay: null, ...openStatus(rule.minHours - earned, b, asOf) };
    }

    case "biennial_anniversary": {
      const rule = versionOn(rules, code, asOf) ?? latest;
      const relevant = records
        .filter((r) => r.creditCategory === rule.creditCategory && r.day <= asOf)
        .sort((x, y) => y.day - x.day);
      // Latest day on which the hours earned in the two years before it reached the minimum.
      let done: number | null = null;
      let counted: EngineRecord[] = [];
      for (const r of relevant) {
        const span = relevant.filter((x) => x.day <= r.day && x.day > addYears(r.day, -2));
        if (sum(span) >= rule.minHours) {
          done = r.day;
          counted = span;
          break;
        }
      }
      if (done === null || addYears(done, 2) < s) {
        const due = s + (rule.windowDays ?? 0);
        const earned = sum(relevant.filter((r) => r.day >= s));
        return {
          code,
          rule,
          hoursEarned: earned,
          hoursRequired: rule.minHours,
          windowStart: s,
          dueDay: due,
          completedDay: null,
          recordIds: relevant.filter((r) => r.day >= s).map((r) => r.id),
          ...openStatus(rule.minHours - earned, due, asOf),
        };
      }
      const next = addYears(done, 2);
      const base = {
        hoursEarned: sum(counted),
        hoursRequired: rule.minHours,
        windowStart: addYears(done, -2),
        dueDay: next,
        completedDay: done,
        recordIds: counted.map((r) => r.id),
      };
      if (asOf > next) {
        return { code, rule, ...base, status: "deficient", nextStep: `Was due again ${formatDay(next)}. Complete ${hrs(rule.minHours)} to meet it.` };
      }
      if (next - asOf <= DUE_SOON_DAYS) {
        return { code, rule, ...base, status: "due_soon", nextStep: `Met on ${formatDay(done)}. Due again by ${formatDay(next)}.` };
      }
      return { code, rule, ...base, status: "complete", nextStep: `Met on ${formatDay(done)}. Due again by ${formatDay(next)}.` };
    }

    case "per_session": {
      const rule = versionOn(rules, code, asOf) ?? latest;
      // Most recent regular session that ended on or before asOf.
      const y = new Date(asOf * 86_400_000).getUTCFullYear();
      let sessionEnd = 0;
      for (let year = y - (y % 2 === 0 ? 1 : 0); year > y - 4; year -= 2) {
        const end = Math.floor(Date.UTC(year, SESSION_END_MONTH, 1) / 86_400_000);
        if (end <= asOf) {
          sessionEnd = end;
          break;
        }
      }
      const nextSession = addYears(sessionEnd, 2);
      if (s > sessionEnd) {
        return { code, rule, ...notYet(rule, nextSession, "Due after the next regular legislative session.") };
      }
      const due = addYears(sessionEnd, 1);
      return { code, rule, ...windowed(rule, records, sessionEnd, due, asOf) };
    }
  }
}

/** Every requirement that applies to the trustee, in rule-table order. */
export function evaluate(
  trustee: EngineTrustee,
  records: EngineRecord[],
  rules: RequirementRule[],
  asOf: number,
): RequirementResult[] {
  const codes = [...new Set(rules.map((r) => r.code))];
  return codes
    .map((code) => evaluateRequirement(code, trustee, records, rules, asOf))
    .filter((r): r is RequirementResult => r !== null);
}

export type AnnualStanding = "deficient" | "exceeded" | "completed" | "first_year";

/**
 * How a trustee would be named in the announcement 19 TAC 61.1(k) requires before a trustee
 * election: deficient, exceeded, or completed. First-year trustees are shown separately because
 * their year is measured at the first anniversary.
 */
export function annualStanding(results: RequirementResult[], trustee: EngineTrustee, asOf: number): AnnualStanding {
  if (results.some((r) => r.status === "deficient")) return "deficient";
  if (asOf < addYears(trustee.startDay, 1)) return "first_year";
  if (results.some((r) => r.status === "exceeded")) return "exceeded";
  return "completed";
}
