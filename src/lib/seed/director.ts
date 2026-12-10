/**
 * Synthetic figures for the director's view (screen K) and the member-needs panel (screen L).
 * Everything here is invented for the demo and labelled synthetic on screen. Budget lines are shown as
 * a percent of plan only: the brief allows no dollar figures anywhere (section 10).
 */
import type { Program } from "@/lib/lms/catalog";

import type { RegionCode } from "@/lib/types";

/** Enrollments this program year, by region and program. Demo scale, not TASB's numbers. */
export const PARTICIPATION: Record<RegionCode, Record<Program, number>> = {
  A: { olc: 64, tti: 9, boi: 5, ltasb: 1 },
  B: { olc: 51, tti: 7, boi: 3, ltasb: 1 },
  C: { olc: 47, tti: 6, boi: 4, ltasb: 0 },
  D: { olc: 38, tti: 5, boi: 2, ltasb: 1 },
};

/** Course starts and finishes this program year for the six playable courses (synthetic). */
export const COURSE_FUNNEL: Record<string, { started: number; finished: number }> = {
  "c-ai": { started: 58, finished: 47 },
  "c-outcomes": { started: 33, finished: 24 },
  "c-budget": { started: 21, finished: 18 },
  "c-policy": { started: 26, finished: 22 },
  "c-president": { started: 12, finished: 10 },
  "c-community": { started: 17, finished: 15 },
};

/** Seeded evaluation answers: count of responses and the mean for each of the five questions. */
export const SEEDED_EVALUATIONS: Record<string, { responses: number; means: [number, number, number, number, number] }> = {
  "c-ai": { responses: 39, means: [4.6, 4.4, 4.1, 4.3, 4.5] },
  "c-outcomes": { responses: 20, means: [4.5, 3.9, 4.2, 3.8, 4.2] },
  "c-budget": { responses: 15, means: [4.3, 4.2, 4.0, 4.1, 4.1] },
  "c-policy": { responses: 18, means: [4.0, 4.3, 3.9, 4.4, 4.0] },
  "c-president": { responses: 9, means: [4.7, 4.5, 4.6, 4.2, 4.8] },
  "c-community": { responses: 12, means: [4.2, 4.1, 3.7, 4.5, 4.0] },
};

export type Target = { label: string; target: number; unit: "%" | "of 5"; source: "computed" | "synthetic"; synthetic?: number };

/** Division performance targets. Computed ones are worked out from the demo data on the page. */
export const TARGETS: Target[] = [
  { label: "Trustees with no requirement deficient", target: 90, unit: "%", source: "computed" },
  { label: "Course finishes, as a share of starts", target: 80, unit: "%", source: "computed" },
  { label: "Average course evaluation", target: 4.2, unit: "of 5", source: "computed" },
  { label: "Districts with a board self-assessment this year", target: 50, unit: "%", source: "synthetic", synthetic: 42 },
];

/** Spent to date as a percent of each line's plan. The fiscal year is half over in the demo. */
export const YEAR_ELAPSED_PCT = 50;
export const BUDGET_LINES: Array<{ line: string; pctOfPlan: number }> = [
  { line: "Course production", pctOfPlan: 44 },
  { line: "Consulting and coaching delivery", pctOfPlan: 53 },
  { line: "Institutes and events", pctOfPlan: 61 },
  { line: "Learning platform and hosting", pctOfPlan: 38 },
  { line: "Publications and website", pctOfPlan: 47 },
];

/** Consultant capacity for the next four weeks: days assigned against days available. No scores. */
export const CAPACITY_WEEKS = 4;
export const CAPACITY: Record<string, Array<{ assigned: number; available: number }>> = {
  "s-02": [{ assigned: 4, available: 5 }, { assigned: 5, available: 5 }, { assigned: 3, available: 4 }, { assigned: 2, available: 5 }],
  "s-03": [{ assigned: 3, available: 5 }, { assigned: 4, available: 5 }, { assigned: 5, available: 5 }, { assigned: 4, available: 5 }],
  "s-04": [{ assigned: 2, available: 3 }, { assigned: 3, available: 5 }, { assigned: 2, available: 5 }, { assigned: 1, available: 5 }],
  "s-06": [{ assigned: 5, available: 5 }, { assigned: 4, available: 5 }, { assigned: 4, available: 5 }, { assigned: 3, available: 5 }],
};

export type NeedTheme = {
  theme: string;
  mentions: number;
  heardFrom: string;
  /** A catalog course that answers it, or null when it is a gap. */
  courseId: string | null;
  proposal: string;
};

/** Themes from synthetic evaluation comments, help requests and consultant notes. */
export const NEEDS: NeedTheme[] = [
  {
    theme: "Which cybersecurity courses count under the certified-provider rule",
    mentions: 23,
    heardFrom: "help requests and recordkeeper notes",
    courseId: null,
    proposal: "Gap. Build a short course with a certified provider and post the provider number on the record.",
  },
  {
    theme: "Parental rights hours for new and returning trustees",
    mentions: 17,
    heardFrom: "help requests",
    courseId: null,
    proposal: "Gap. Link to the TEA Learn course from the pathway and add a plain-language explainer.",
  },
  {
    theme: "Questions to ask before the district adopts an AI tool",
    mentions: 14,
    heardFrom: "evaluation comments",
    courseId: "c-ai",
    proposal: "Covered. Add a board-meeting discussion guide to the course.",
  },
  {
    theme: "Reading the budget before the adoption vote",
    mentions: 11,
    heardFrom: "consultant notes",
    courseId: "c-budget",
    proposal: "Covered. Offer it as a live session in the spring budget season.",
  },
  {
    theme: "Running a meeting with a large public-comment turnout",
    mentions: 9,
    heardFrom: "BOI coaching circles",
    courseId: "c-president",
    proposal: "Partly covered. Turn the catalog card on public comment into a playable course.",
  },
];
