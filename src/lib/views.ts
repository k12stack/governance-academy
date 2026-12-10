import "server-only";
import { loadDataset } from "./data";
import { currentPersona } from "./persona-server";
import { scopeFor, type Scope } from "./access";
import { asLearningRecord, readAddedCredit, type AddedRecord } from "./added-credit";
import { demoToday } from "./engine/dates";
import { RULES, type RequirementRule } from "./seed/rules";
import { readRuleEdit, rulesWithEdit, type RuleEdit } from "./rule-edit";
import { evaluateTrustee, type TrusteeEvaluation } from "./engine/dataset";
import type { DemoDataset, District, LearningRecord, Provider, Trustee } from "./types";
import type { Persona } from "./personas";
import { lmsRecords, readLms, type LmsState } from "./lms/state";
import { COHORT } from "./lms/cohort";

export type Context = {
  persona: Persona;
  ds: DemoDataset;
  scope: Scope;
  today: number;
  added: AddedRecord[];
  /** Records added in this browser: recordkeeper credit plus LMS completions and attendance. */
  addedRecords: LearningRecord[];
  lms: LmsState;
  /** The rule table, with any live rule edit made in this browser. */
  rules: RequirementRule[];
  ruleEdit: RuleEdit | null;
};

export async function loadContext(): Promise<Context> {
  const [persona, ds, added, lms, ruleEdit] = await Promise.all([
    currentPersona(),
    loadDataset(),
    readAddedCredit(),
    readLms(),
    readRuleEdit(),
  ]);
  const addedRecords = [...added.map(asLearningRecord), ...lmsRecords(lms, [...COHORT.sessions])];
  return {
    persona,
    ds,
    scope: scopeFor(persona, ds),
    today: demoToday(),
    added,
    addedRecords,
    lms,
    rules: rulesWithEdit(ruleEdit),
    ruleEdit,
  };
}

export type RecordRow = LearningRecord & { providerName: string; providerNumber: string | null; day: number };

export type RecordView = {
  trustee: Trustee;
  district: District;
  evaluation: TrusteeEvaluation;
  records: RecordRow[];
  isSelf: boolean;
};

/** One trustee's record, or null when the persona may not open it. */
export function recordView(ctx: Context, trusteeId?: string | null): RecordView | null {
  const id = trusteeId ?? ctx.scope.selfTrusteeId;
  if (!id || !ctx.scope.trusteeIds.has(id)) return null;
  const trustee = ctx.ds.trustees.find((t) => t.id === id);
  if (!trustee) return null;
  const district = ctx.ds.districts.find((d) => d.id === trustee.districtId)!;
  const providers = new Map<string, Provider>(ctx.ds.providers.map((p) => [p.id, p]));
  const addedById = new Map(ctx.added.map((a) => [a.id, a]));
  const records: RecordRow[] = [...ctx.ds.records, ...ctx.addedRecords]
    .filter((r) => r.trusteeId === id)
    .map((r) => {
      const p = r.providerId ? providers.get(r.providerId) : undefined;
      const a = addedById.get(r.id);
      return {
        ...r,
        providerName: a?.providerName ?? p?.name ?? "Unknown provider",
        providerNumber: a?.providerNumber ?? p?.registrationNumber ?? null,
        day: ctx.today + r.completedOffsetDays,
      };
    })
    .sort((a, b) => b.day - a.day);
  return {
    trustee,
    district,
    evaluation: evaluateTrustee(ctx.ds, trustee, ctx.today, ctx.addedRecords, ctx.rules),
    records,
    isSelf: id === ctx.scope.selfTrusteeId,
  };
}

export type BoardView = {
  district: District;
  rows: TrusteeEvaluation[];
};

/** A board this persona may view, defaulting to the first in scope. */
export function boardView(ctx: Context, districtId?: string | null): BoardView | null {
  const district = ctx.scope.districts.find((d) => d.id === districtId) ?? ctx.scope.districts[0];
  if (!district) return null;
  const rows = ctx.ds.trustees
    .filter((t) => t.districtId === district.id)
    .map((t) => evaluateTrustee(ctx.ds, t, ctx.today, ctx.addedRecords, ctx.rules));
  return { district, rows };
}

export const fullName = (t: Pick<Trustee, "firstName" | "lastName">) => `${t.firstName} ${t.lastName}`;

export const OFFICE_LABEL: Record<Trustee["office"], string> = {
  president: "Board president",
  vice_president: "Vice president",
  secretary: "Secretary",
  member: "Trustee",
};

export const SOURCE_LABEL: Record<LearningRecord["sourceSystem"], string> = {
  academy_lms: "Governance Academy course",
  tasb_event: "Event session",
  non_tasb_provider: "Outside provider (entered by recordkeeper)",
  esc: "Education service center",
  district: "District",
  tea_learn: "TEA Learn certificate",
  legacy_import: "Earlier record (imported)",
};

/** Plain name of what a credit category counts toward, e.g. "Cybersecurity". */
export const CATEGORY_TITLE: Map<string, string> = new Map(
  RULES.map((r) => [r.creditCategory, r.title.replace(/ \((initial|annual|first year)\)$/, "")]),
);
