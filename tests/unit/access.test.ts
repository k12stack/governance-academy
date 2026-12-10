import { describe, expect, it } from "vitest";
import { scopeFor } from "@/lib/access";
import { generateDataset } from "@/lib/seed/generate";
import { getPersona } from "@/lib/personas";

const ds = generateDataset();
const scope = (id: string) => scopeFor(getPersona(id), ds);

describe("persona scope", () => {
  it("lets a trustee see only their own record", () => {
    const s = scope("new-trustee");
    expect([...s.trusteeIds]).toEqual(["t-d01-6"]);
    expect(s.districts).toEqual([]);
    expect(s.canEnterCredit).toBe(false);
  });

  it("lets the board president read their own board and the announcement", () => {
    const s = scope("board-president");
    expect(s.districts.map((d) => d.id)).toEqual(["d01"]);
    expect(s.trusteeIds.has("t-d01-6")).toBe(true);
    expect(s.trusteeIds.has("t-d03-4")).toBe(false);
    expect(s.canSeeAnnouncement).toBe(true);
    expect(s.canEnterCredit).toBe(false);
  });

  it("lets only the recordkeeper enter credit, for their own board", () => {
    const s = scope("recordkeeper");
    expect(s.canEnterCredit).toBe(true);
    expect(s.districts.map((d) => d.id)).toEqual(["d01"]);
    expect(["consultant", "director", "designer"].some((p) => scope(p).canEnterCredit)).toBe(false);
  });

  it("limits the consultant to their region and gives the designer no records", () => {
    expect(scope("consultant").districts.every((d) => d.region === "A")).toBe(true);
    expect(scope("designer").trusteeIds.size).toBe(0);
    expect(scope("director").districts).toHaveLength(ds.districts.length);
  });
});
