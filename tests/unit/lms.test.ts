import { describe, expect, it } from "vitest";
import { generateDataset } from "@/lib/seed/generate";
import { evaluateTrustee } from "@/lib/engine/dataset";
import { demoToday } from "@/lib/engine/dates";
import { certificateId, lmsRecords, type LmsState } from "@/lib/lms/state";
import { CATALOG, courseById, isPlayable } from "@/lib/lms/catalog";
import { COHORT, seededAttendance } from "@/lib/lms/cohort";

const ds = generateDataset();
const today = demoToday();
const trustee = (id: string) => ds.trustees.find((t) => t.id === id)!;
const status = (id: string, code: string, extra: ReturnType<typeof lmsRecords> = []) =>
  evaluateTrustee(ds, trustee(id), today, extra).results.find((r) => r.code === code)?.status;
const empty = (): LmsState => ({ progress: {}, completions: [], attendance: [], evaluations: [] });

describe("learning platform", () => {
  it("every playable course has a passable check and a valid prerequisite", () => {
    for (const c of CATALOG.filter(isPlayable)) {
      const check = c.lessons.find((l) => l.kind === "check");
      expect(check, c.id).toBeDefined();
      if (check?.kind === "check") expect(check.passMark).toBeLessThanOrEqual(check.questions.length);
      for (const p of c.prerequisites) expect(courseById(p), c.id).toBeDefined();
    }
  });

  it("posts a completion that satisfies the AI requirement", () => {
    expect(status("t-d01-6", "AI")).not.toBe("complete");
    const state = empty();
    state.completions.push({ trusteeId: "t-d01-6", courseId: "c-ai", offset: 0, certId: certificateId("t-d01-6", "c-ai", today), score: 4, of: 4 });
    expect(status("t-d01-6", "AI", lmsRecords(state, [...COHORT.sessions]))).toBe("complete");
  });

  it("posts attendance as a session record", () => {
    const state = empty();
    state.attendance.push({ trusteeId: "t-d01-1", sessionId: "boi-live-2", offset: 0 });
    const [rec] = lmsRecords(state, [...COHORT.sessions]);
    expect(rec).toMatchObject({ verb: "attended", sourceSystem: "tasb_event", hours: 1.5 });
  });

  it("makes stable certificate ids and seeds attendance only for past sessions", () => {
    expect(certificateId("a", "b", 1)).toBe(certificateId("a", "b", 1));
    expect(certificateId("a", "b", 1)).not.toBe(certificateId("a", "b", 2));
    expect(seededAttendance("boi-live-1").length).toBe(COHORT.roster.length - 1);
    expect(seededAttendance("boi-live-3")).toEqual([]);
  });
});

describe("live rule edit", async () => {
  const { rulesWithEdit } = await import("@/lib/rule-edit");
  it("changes the current version only and every trustee is evaluated against it", () => {
    const edited = rulesWithEdit({ code: "CYBER", minHours: 2, by: "BDS director" });
    expect(edited.filter((r) => r.code === "CYBER").map((r) => r.minHours)).toEqual([1, 2]);
    const deficient = (rules: typeof edited) =>
      ds.trustees.filter((t) => evaluateTrustee(ds, t, today, [], rules).results.some((r) => r.code === "CYBER" && r.status === "deficient")).length;
    expect(deficient(edited)).toBeGreaterThan(deficient(rulesWithEdit(null)));
  });
});
