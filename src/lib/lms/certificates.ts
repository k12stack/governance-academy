import "server-only";
import type { Context } from "@/lib/views";
import { courseById, type Course } from "./catalog";

export type Certificate = {
  id: string;
  trusteeId: string;
  trusteeName: string;
  course: Course;
  day: number;
  score: number;
  of: number;
};

/** Find a certificate issued in this browser. A real build would look it up in the shared ledger. */
export function findCertificate(ctx: Context, certId: string): Certificate | null {
  const id = certId.trim().toUpperCase();
  const c = ctx.lms.completions.find((x) => x.certId === id);
  const course = c ? courseById(c.courseId) : undefined;
  const trustee = c ? ctx.ds.trustees.find((t) => t.id === c.trusteeId) : undefined;
  if (!c || !course || !trustee) return null;
  return {
    id: c.certId,
    trusteeId: trustee.id,
    trusteeName: `${trustee.firstName} ${trustee.lastName}`,
    course,
    day: ctx.today + c.offset,
    score: c.score,
    of: c.of,
  };
}
