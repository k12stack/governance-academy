"use server";

import { redirect } from "next/navigation";
import { loadContext } from "@/lib/views";
import { courseById, isPlayable } from "@/lib/lms/catalog";
import { certificateId, progressKey, readLms, writeLms } from "@/lib/lms/state";
import { COHORT, checkInOpen } from "@/lib/lms/cohort";

async function learner() {
  const ctx = await loadContext();
  const trusteeId = ctx.scope.selfTrusteeId;
  if (!trusteeId) redirect("/catalog?trustee-only=1");
  return { ctx, trusteeId };
}

function playable(courseId: string) {
  const course = courseById(courseId);
  if (!course || !isPlayable(course)) redirect("/catalog");
  return course;
}

/** Enroll (or resume): goes to the first lesson not yet finished. */
export async function startCourse(courseId: string) {
  const { trusteeId } = await learner();
  const course = playable(courseId);
  const state = await readLms();
  const key = progressKey(trusteeId, courseId);
  const done = state.progress[key] ?? 0;
  if (state.progress[key] === undefined) {
    state.progress[key] = 0;
    await writeLms(state);
  }
  redirect(`/learn/${courseId}/${Math.min(done + 1, course.lessons.length)}`);
}

/** Marks a video or document lesson finished and moves on. */
export async function finishLesson(courseId: string, lesson: number) {
  const { trusteeId } = await learner();
  const course = playable(courseId);
  const state = await readLms();
  const key = progressKey(trusteeId, courseId);
  state.progress[key] = Math.max(state.progress[key] ?? 0, lesson);
  await writeLms(state);
  redirect(`/learn/${courseId}/${Math.min(lesson + 1, course.lessons.length)}`);
}

/** Grades the knowledge check. Passing the final check issues the certificate and writes one ledger record. */
export async function submitCheck(courseId: string, lesson: number, formData: FormData) {
  const { ctx, trusteeId } = await learner();
  const course = playable(courseId);
  const l = course.lessons[lesson - 1];
  if (!l || l.kind !== "check") redirect(`/learn/${courseId}/1`);
  const score = l.questions.reduce((n, q, i) => (Number(formData.get(`q${i}`)) === q.answer ? n + 1 : n), 0);
  if (score < l.passMark) redirect(`/learn/${courseId}/${lesson}?score=${score}`);

  const state = await readLms();
  state.progress[progressKey(trusteeId, courseId)] = course.lessons.length;
  if (!state.completions.some((c) => c.trusteeId === trusteeId && c.courseId === courseId)) {
    state.completions.push({
      trusteeId,
      courseId,
      offset: 0,
      certId: certificateId(trusteeId, courseId, ctx.today),
      score,
      of: l.questions.length,
    });
  }
  await writeLms(state);
  redirect(`/learn/${courseId}/complete`);
}

/** Five-question course evaluation after completion. Results feed the director's view. */
export async function submitEvaluation(courseId: string, formData: FormData) {
  const { trusteeId } = await learner();
  const ratings = [0, 1, 2, 3, 4].map((i) => Number(formData.get(`r${i}`)));
  if (ratings.some((r) => !Number.isInteger(r) || r < 1 || r > 5)) redirect(`/learn/${courseId}/complete?eval=missing`);
  const state = await readLms();
  state.evaluations = state.evaluations.filter((e) => !(e.trusteeId === trusteeId && e.courseId === courseId));
  state.evaluations.push({ trusteeId, courseId, ratings });
  await writeLms(state);
  redirect(`/learn/${courseId}/complete?eval=thanks`);
}

/** Check-in with the code the facilitator reads out. Attendance posts credit. */
export async function checkIn(sessionId: string, formData: FormData) {
  const { trusteeId } = await learner();
  const session = COHORT.sessions.find((s) => s.id === sessionId);
  if (!session || !checkInOpen(session) || !(COHORT.roster as readonly string[]).includes(trusteeId)) redirect("/programs/boi?checkin=closed");
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  if (code !== session.code) redirect("/programs/boi?checkin=wrong");
  const state = await readLms();
  if (!state.attendance.some((a) => a.sessionId === sessionId && a.trusteeId === trusteeId)) {
    state.attendance.push({ trusteeId, sessionId, offset: 0 });
    await writeLms(state);
  }
  redirect("/programs/boi?checkin=ok");
}
