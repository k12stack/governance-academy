/**
 * One Board Officer Institute cohort, as the example of blended, instructor-led delivery
 * (BOI is described publicly as remote coaching in cohorts; source S4). Everything here is fictional.
 */
export type CohortSession = {
  id: string;
  kind: "live" | "coaching";
  title: string;
  /** Days from the demo date. */
  offset: number;
  hours: number;
  creditCategory: string;
  /** Check-in code the facilitator reads out. Synthetic. */
  code: string;
};

export const COHORT = {
  id: "boi-winter",
  name: "Board Officer Institute, winter cohort (demo)",
  facilitatorStaffId: "s-02",
  modules: ["c-policy", "c-president"],
  /** Officers from several fictional boards, including the board president persona. */
  roster: ["t-d01-1", "t-d02-1", "t-d04-2", "t-d05-1", "t-d06-3", "t-d08-1", "t-d10-2", "t-d12-1"],
  sessions: [
    { id: "boi-live-1", kind: "live", title: "BOI live session 1: The officer's role", offset: -28, hours: 1.5, creditCategory: "additional_ce", code: "OAK-418" },
    { id: "boi-coach-1", kind: "coaching", title: "BOI coaching circle 1", offset: -14, hours: 1, creditCategory: "additional_ce", code: "ELM-207" },
    { id: "boi-live-2", kind: "live", title: "BOI live session 2: Running the meeting", offset: 0, hours: 1.5, creditCategory: "additional_ce", code: "PECAN-552" },
    { id: "boi-coach-2", kind: "coaching", title: "BOI coaching circle 2", offset: 14, hours: 1, creditCategory: "additional_ce", code: "CEDAR-631" },
    { id: "boi-live-3", kind: "live", title: "BOI live session 3: Leading the team of eight", offset: 28, hours: 1.5, creditCategory: "additional_ce", code: "LIVE-744" },
  ] satisfies CohortSession[],
} as const;

/** Synthetic attendance for sessions already held (everyone on the roster but one per session). */
export function seededAttendance(sessionId: string): string[] {
  const s = COHORT.sessions.find((x) => x.id === sessionId);
  if (!s || s.offset >= 0) return [];
  const skip = COHORT.sessions.indexOf(s) + 2;
  return COHORT.roster.filter((_, i) => i !== skip);
}

/** Check-in is open on the day of the session only. */
export const checkInOpen = (s: CohortSession) => s.offset === 0;
