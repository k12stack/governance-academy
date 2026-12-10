/** Bridges the demo dataset (days as offsets from the demo date) to the engine (absolute days). */
import type { DemoDataset, LearningRecord, Trustee } from "@/lib/types";
import { RULES, type RequirementRule } from "@/lib/seed/rules";
import { annualStanding, evaluate, type AnnualStanding, type EngineRecord, type RequirementResult } from "./evaluate";

export type TrusteeEvaluation = {
  trustee: Trustee;
  results: RequirementResult[];
  standing: AnnualStanding;
};

export function toEngineRecord(r: LearningRecord, today: number): EngineRecord {
  return { id: r.id, creditCategory: r.creditCategory, hours: r.hours, day: today + r.completedOffsetDays };
}

export function evaluateTrustee(
  ds: Pick<DemoDataset, "records">,
  trustee: Trustee,
  today: number,
  extraRecords: LearningRecord[] = [],
  rules: RequirementRule[] = RULES,
): TrusteeEvaluation {
  const engineTrustee = { startDay: today + trustee.startOffsetDays, isPresident: trustee.office === "president" };
  const records = [...ds.records, ...extraRecords]
    .filter((r) => r.trusteeId === trustee.id)
    .map((r) => toEngineRecord(r, today));
  const results = evaluate(engineTrustee, records, rules, today);
  return { trustee, results, standing: annualStanding(results, engineTrustee, today) };
}
