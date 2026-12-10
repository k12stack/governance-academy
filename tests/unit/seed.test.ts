import { describe, expect, it } from "vitest";
import { DISTRICT_NAMES, generateDataset } from "@/lib/seed/generate";
import { RULES } from "@/lib/seed/rules";
import { PERSONAS } from "@/lib/personas";

const data = generateDataset();

describe("synthetic dataset", () => {
  it("is deterministic", () => {
    expect(generateDataset()).toEqual(data);
  });

  it("has 12 districts in 4 regions with 7 trustees each", () => {
    expect(data.districts).toHaveLength(12);
    expect(new Set(data.districts.map((d) => d.region))).toEqual(new Set(["A", "B", "C", "D"]));
    for (const d of data.districts) {
      expect(data.trustees.filter((t) => t.districtId === d.id)).toHaveLength(7);
    }
  });

  it("has exactly one president per board", () => {
    for (const d of data.districts) {
      expect(data.trustees.filter((t) => t.districtId === d.id && t.office === "president")).toHaveLength(1);
    }
  });

  it("has roughly 20 percent first-year trustees", () => {
    const share = data.trustees.filter((t) => t.startOffsetDays > -365).length / data.trustees.length;
    expect(share).toBeGreaterThanOrEqual(0.15);
    expect(share).toBeLessThanOrEqual(0.3);
  });

  it("has 8 staff and unique ids everywhere", () => {
    expect(data.staff).toHaveLength(8);
    for (const list of [data.districts, data.trustees, data.records, data.providers, data.staff]) {
      const ids = list.map((x) => x.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("only records credit for known trustees and providers, never in the future", () => {
    const trustees = new Set(data.trustees.map((t) => t.id));
    const providers = new Set(data.providers.map((p) => p.id));
    for (const r of data.records) {
      expect(trustees.has(r.trusteeId)).toBe(true);
      if (r.providerId) expect(providers.has(r.providerId)).toBe(true);
      expect(r.completedOffsetDays).toBeLessThanOrEqual(0);
      expect(r.hours).toBeGreaterThan(0);
    }
  });

  it("uses only fictional district names from the checked list", () => {
    expect(data.districts.map((d) => d.name)).toEqual(DISTRICT_NAMES.map(([n]) => n));
  });

  it("binds every persona to a record that exists", () => {
    for (const p of PERSONAS) {
      const pool =
        p.binding === "trustee" ? data.trustees : p.binding === "district" ? data.districts : data.staff;
      expect(pool.some((x) => x.id === p.subjectId)).toBe(true);
    }
  });

  it("places the new-trustee persona in month 2 and the experienced persona past year one", () => {
    expect(data.trustees.find((t) => t.id === "t-d01-6")!.startOffsetDays).toBe(-60);
    expect(data.trustees.find((t) => t.id === "t-d03-4")!.startOffsetDays).toBeLessThan(-365);
    expect(data.trustees.find((t) => t.id === "t-d01-1")!.startOffsetDays).toBeLessThan(-365);
  });
});

describe("requirement rules", () => {
  it("cite a source and verification date on every rule", () => {
    for (const r of RULES) {
      expect(r.sourceUrl).toMatch(/^https:\/\/(www\.)?(tasb\.org|tea\.texas\.gov)\//);
      expect(r.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("have unique code and version pairs", () => {
    expect(new Set(RULES.map((r) => `${r.code}@${r.version}`)).size).toBe(RULES.length);
  });

  it("map every credit category used in the data to a rule", () => {
    const categories = new Set(RULES.map((r) => r.creditCategory));
    for (const rec of data.records) expect(categories.has(rec.creditCategory)).toBe(true);
  });
});
