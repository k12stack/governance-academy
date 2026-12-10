import { describe, expect, it } from "vitest";
import { addYears, dayFromIso } from "@/lib/engine/dates";
import { annualStanding, evaluate, evaluateRequirement, type EngineRecord, type EngineTrustee } from "@/lib/engine/evaluate";
import { RULES, type RequirementRule } from "@/lib/seed/rules";

const D = dayFromIso;
let seq = 0;
const rec = (creditCategory: string, hours: number, day: number): EngineRecord => ({ id: `r${++seq}`, creditCategory, hours, day });
const trustee = (start: string, isPresident = false): EngineTrustee => ({ startDay: D(start), isPresident });
const one = (code: string, t: EngineTrustee, records: EngineRecord[], asOf: string, rules = RULES) =>
  evaluateRequirement(code, t, records, rules, D(asOf));

describe("days-from-start windows", () => {
  const t = trustee("2026-09-01");
  it("is in progress with no records and time left", () => {
    expect(one("OMA", t, [], "2026-09-10")?.status).toBe("in_progress");
  });
  it("is due soon within 30 days of day 90", () => {
    const r = one("OMA", t, [], "2026-11-01");
    expect(r?.status).toBe("due_soon");
    expect(r?.dueDay).toBe(D("2026-09-01") + 90);
  });
  it("is still not deficient on day 90 itself", () => {
    expect(one("OMA", t, [], "2026-11-30")?.status).toBe("due_soon");
  });
  it("is deficient on day 91", () => {
    expect(one("OMA", t, [], "2026-12-01")?.status).toBe("deficient");
  });
  it("is deficient the day after the 120-day deadline", () => {
    expect(one("TEC_ORIENT", t, [rec("tec_orientation", 2, D("2026-10-01"))], "2026-12-31")?.status).toBe("deficient");
  });
  it("is complete when hours meet the minimum", () => {
    const r = one("TEC_ORIENT", t, [rec("tec_orientation", 3, D("2026-10-01"))], "2026-12-30");
    expect(r?.status).toBe("complete");
    expect(r?.completedDay).toBe(D("2026-10-01"));
  });
  it("adds partial records together", () => {
    const r = one("LOCAL_ORIENT", t, [rec("local_orientation", 1.5, D("2026-09-05")), rec("local_orientation", 1.5, D("2026-09-20"))], "2026-10-01");
    expect(r?.status).toBe("complete");
    expect(r?.hoursEarned).toBe(3);
  });
  it("counts late credit as curing a deficiency", () => {
    expect(one("OMA", t, [rec("oma", 1, D("2026-12-05"))], "2026-12-10")?.status).toBe("complete");
  });
  it("ignores credit dated after the as-of day", () => {
    expect(one("OMA", t, [rec("oma", 1, D("2026-10-05"))], "2026-10-01")?.status).toBe("in_progress");
  });
  it("ignores credit earned before taking office", () => {
    expect(one("OMA", t, [rec("oma", 1, D("2026-08-01"))], "2026-09-10")?.hoursEarned).toBe(0);
  });
});

describe("who a requirement applies to", () => {
  it("drops first-year items once the first year is over", () => {
    expect(one("OMA", trustee("2024-01-10"), [], "2026-12-10")).toBeNull();
  });
  it("shows experienced-only items as not yet applicable in the first year", () => {
    const r = one("ADDL_CE_ANNUAL", trustee("2026-09-01"), [], "2026-12-10");
    expect(r?.status).toBe("not_yet_applicable");
    expect(r?.windowStart).toBe(addYears(D("2026-09-01"), 1));
  });
  it("adds the president requirement only for the board president", () => {
    expect(one("PRESIDENT_CE", trustee("2022-03-01"), [], "2026-12-10")).toBeNull();
    expect(one("PRESIDENT_CE", trustee("2022-03-01", true), [], "2026-12-10")).not.toBeNull();
  });
  it("shows a rule that is not yet in effect as not yet applicable", () => {
    const r = one("AI", trustee("2022-03-01"), [], "2026-06-01");
    expect(r?.status).toBe("not_yet_applicable");
    expect(r?.windowStart).toBe(D("2026-09-01"));
  });
});

describe("annual requirements measured from the anniversary", () => {
  const t = trustee("2021-03-15");
  it("is complete when done in the current anniversary year", () => {
    expect(one("TEAM_BUILDING", t, [rec("team_building", 3, D("2026-05-01"))], "2026-12-10")?.status).toBe("complete");
  });
  it("is due soon when the anniversary is near and this year is open", () => {
    const r = one("TEAM_BUILDING", t, [rec("team_building", 3, D("2025-01-01"))], "2026-02-20");
    expect(r?.status).toBe("due_soon");
    expect(r?.dueDay).toBe(D("2026-03-15"));
  });
  it("is deficient when last year was missed and not made up", () => {
    expect(one("TEAM_BUILDING", t, [], "2027-06-01")?.status).toBe("deficient");
  });
  it("does not count a year that began before a new rule took effect as missed", () => {
    // AI took effect 2026-09-01; this trustee's year began 2026-03-15.
    expect(one("AI", t, [], "2026-12-10")?.status).toBe("in_progress");
  });
  it("marks additional hours above the minimum as exceeded", () => {
    const r = one("ADDL_CE_ANNUAL", t, [rec("additional_ce", 8, D("2026-04-01"))], "2026-12-10");
    expect(r?.status).toBe("exceeded");
    expect(r?.hoursEarned).toBe(8);
  });
  it("credits board president hours", () => {
    expect(one("PRESIDENT_CE", trustee("2021-03-15", true), [rec("president_leadership", 1.5, D("2026-06-01"))], "2026-12-10")?.status).toBe("complete");
  });
});

describe("rule versions", () => {
  const t = trustee("2021-03-15");
  it("uses the cybersecurity version in effect at the due date", () => {
    const r = one("CYBER", t, [rec("cybersecurity", 1, D("2026-04-01"))], "2026-12-10");
    expect(r?.rule.version).toBe(2);
    expect(r?.status).toBe("complete");
  });
  it("applies a mid-term change in required hours from the new version only", () => {
    const rules: RequirementRule[] = RULES.map((r) => (r.code === "CYBER" && r.version === 2 ? { ...r, minHours: 2 } : r));
    // Last year (v1, 1 hour) was met; this year (v2, 2 hours) has 1 hour so far.
    const records = [rec("cybersecurity", 1, D("2025-06-01")), rec("cybersecurity", 1, D("2026-04-01"))];
    const r = one("CYBER", t, records, "2026-12-10", rules);
    expect(r?.rule.version).toBe(2);
    expect(r?.hoursRequired).toBe(2);
    expect(r?.status).toBe("in_progress");
  });
});

describe("two-year requirements", () => {
  const t = trustee("2020-01-10");
  it("is complete within two years of the last completion", () => {
    const r = one("SCHOOL_SAFETY", t, [rec("school_safety", 2, D("2025-11-01"))], "2026-12-10");
    expect(r?.status).toBe("complete");
    expect(r?.dueDay).toBe(D("2027-11-01"));
  });
  it("is due soon in the last 30 days of the two-year window", () => {
    expect(one("SCHOOL_SAFETY", t, [rec("school_safety", 2, D("2024-12-20"))], "2026-12-10")?.status).toBe("due_soon");
  });
  it("is deficient the day after the two-year window closes", () => {
    expect(one("SCHOOL_SAFETY", t, [rec("school_safety", 2, D("2024-12-09"))], "2026-12-10")?.status).toBe("deficient");
  });
  it("is first due within 120 days for a new trustee", () => {
    const r = one("CHILD_ABUSE", trustee("2026-09-01"), [], "2026-10-01");
    expect(r?.status).toBe("in_progress");
    expect(r?.dueDay).toBe(D("2026-09-01") + 120);
  });
});

describe("legislative update after each session", () => {
  it("is complete when taken in the year after the session", () => {
    expect(one("LEG_UPDATE", trustee("2020-01-10"), [rec("legislative_update", 1.5, D("2026-01-15"))], "2026-12-10")?.status).toBe("complete");
  });
  it("is not yet applicable for a trustee who took office after the session", () => {
    expect(one("LEG_UPDATE", trustee("2026-09-01"), [], "2026-12-10")?.status).toBe("not_yet_applicable");
  });
});

describe("credit sources", () => {
  it("counts recordkeeper-entered and LMS-posted credit the same way", () => {
    const t = trustee("2026-09-01");
    const lms = one("OMA", t, [rec("oma", 1, D("2026-09-20"))], "2026-10-01");
    const entered = one("OMA", t, [{ ...rec("oma", 1, D("2026-09-20")), id: "manual-1" }], "2026-10-01");
    expect(lms?.status).toBe("complete");
    expect(entered?.status).toBe("complete");
    expect(entered?.recordIds).toEqual(["manual-1"]);
  });
});

describe("whole-trustee evaluation", () => {
  it("returns only the requirements that apply, in rule order", () => {
    const codes = evaluate(trustee("2026-09-01"), [], RULES, D("2026-12-10")).map((r) => r.code);
    expect(codes).toContain("OMA");
    expect(codes).not.toContain("PRESIDENT_CE");
    expect(new Set(codes).size).toBe(codes.length);
  });
  it("names a trustee with any deficiency as deficient for the annual announcement", () => {
    const t = trustee("2021-03-15");
    const results = evaluate(t, [], RULES, D("2026-12-10"));
    expect(annualStanding(results, t, D("2026-12-10"))).toBe("deficient");
  });
  it("keeps first-year trustees out of the completed or exceeded count", () => {
    const t = trustee("2026-09-01");
    const results = evaluate(t, [], RULES, D("2026-09-05"));
    expect(annualStanding(results, t, D("2026-09-05"))).toBe("first_year");
  });
});

describe("demo dataset scenarios", async () => {
  const { generateDataset } = await import("@/lib/seed/generate");
  const { evaluateTrustee } = await import("@/lib/engine/dataset");
  const ds = generateDataset();
  const today = D("2026-12-10");
  const byId = (id: string) => evaluateTrustee(ds, ds.trustees.find((t) => t.id === id)!, today);

  it("shows the two deficient-one personas behind on cybersecurity only", () => {
    for (const id of ["t-d01-1", "t-d03-4"]) {
      const deficient = byId(id).results.filter((r) => r.status === "deficient").map((r) => r.code);
      expect(deficient).toEqual(["CYBER"]);
    }
  });
  it("shows the due-soon trustees with team building due soon", () => {
    for (const id of ["t-d05-2", "t-d07-5", "t-d09-3", "t-d11-7"]) {
      expect(byId(id).results.find((r) => r.code === "TEAM_BUILDING")?.status).toBe("due_soon");
    }
  });
  it("has no deficient trustee on the fully complete board", () => {
    const board = ds.trustees.filter((t) => t.districtId === "d02");
    expect(board.every((t) => evaluateTrustee(ds, t, today).standing !== "deficient")).toBe(true);
  });
});
