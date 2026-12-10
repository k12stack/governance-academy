import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import type { LearningRecord } from "@/lib/types";
import { courseById } from "./catalog";

/**
 * Learner activity in the demo: progress, completions, certificates, attendance and evaluations.
 * There is no database (owner decision), so it lives in one cookie in this browser and resets when
 * it is cleared. Completion and attendance become ledger records here and nowhere else.
 */
export const LMS_COOKIE = "ga_lms";

const Completion = z.object({
  trusteeId: z.string(),
  courseId: z.string(),
  offset: z.number().int(),
  certId: z.string(),
  score: z.number().int(),
  of: z.number().int(),
});
const Attendance = z.object({ trusteeId: z.string(), sessionId: z.string(), offset: z.number().int() });
const Evaluation = z.object({ trusteeId: z.string(), courseId: z.string(), ratings: z.array(z.number().int().min(1).max(5)).length(5) });

const State = z.object({
  /** `${trusteeId}:${courseId}` -> number of lessons finished */
  progress: z.record(z.string(), z.number().int().min(0)).default({}),
  completions: z.array(Completion).default([]),
  attendance: z.array(Attendance).default([]),
  evaluations: z.array(Evaluation).default([]),
});
export type LmsState = z.infer<typeof State>;
export type CompletionEntry = z.infer<typeof Completion>;

const EMPTY: LmsState = { progress: {}, completions: [], attendance: [], evaluations: [] };

export async function readLms(): Promise<LmsState> {
  const raw = (await cookies()).get(LMS_COOKIE)?.value;
  if (!raw) return structuredClone(EMPTY);
  try {
    const parsed = State.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : structuredClone(EMPTY);
  } catch {
    return structuredClone(EMPTY);
  }
}

export async function writeLms(state: LmsState) {
  const trimmed: LmsState = {
    progress: state.progress,
    completions: state.completions.slice(-15),
    attendance: state.attendance.slice(-15),
    evaluations: state.evaluations.slice(-15),
  };
  (await cookies()).set(LMS_COOKIE, JSON.stringify(trimmed), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

export const progressKey = (trusteeId: string, courseId: string) => `${trusteeId}:${courseId}`;

/** A short verification id, stable for the same trustee, course and day. */
export function certificateId(trusteeId: string, courseId: string, day: number): string {
  let h = 2166136261;
  for (const ch of `${trusteeId}|${courseId}|${day}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return `GA-${(h >>> 0).toString(36).toUpperCase().padStart(7, "0")}`;
}

/** Ledger records written by the LMS: one per completion and one per attended session. */
export function lmsRecords(state: LmsState, sessions: Array<{ id: string; title: string; hours: number; creditCategory: string }>): LearningRecord[] {
  const out: LearningRecord[] = [];
  for (const c of state.completions) {
    const course = courseById(c.courseId);
    if (!course) continue;
    out.push({
      id: `lms-${c.certId}`,
      trusteeId: c.trusteeId,
      verb: "passed",
      objectType: "course",
      objectTitle: course.title,
      creditCategory: course.creditCategory,
      hours: course.hours,
      completedOffsetDays: c.offset,
      sourceSystem: "academy_lms",
      providerId: "p-academy",
      enteredBy: "system",
    });
  }
  for (const a of state.attendance) {
    const s = sessions.find((x) => x.id === a.sessionId);
    if (!s) continue;
    out.push({
      id: `att-${a.sessionId}-${a.trusteeId}`,
      trusteeId: a.trusteeId,
      verb: "attended",
      objectType: "session",
      objectTitle: s.title,
      creditCategory: s.creditCategory,
      hours: s.hours,
      completedOffsetDays: a.offset,
      sourceSystem: "tasb_event",
      providerId: "p-academy",
      enteredBy: "system",
    });
  }
  return out;
}
