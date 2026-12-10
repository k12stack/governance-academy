import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import type { LearningRecord } from "./types";

/**
 * Outside credit a recordkeeper adds in the demo. There is no database (owner decision), so added
 * records live in a cookie in this browser only and reset when it is cleared.
 */
export const CREDIT_COOKIE = "ga_added_credit";
export const MAX_ADDED = 20;

const AddedRecord = z.object({
  id: z.string().regex(/^added-\d+$/),
  trusteeId: z.string().regex(/^t-d\d{2}-\d$/),
  objectTitle: z.string().min(1).max(120),
  creditCategory: z.string().regex(/^[a-z_]+$/),
  hours: z.number().positive().max(40),
  completedOffsetDays: z.number().int().min(-3650).max(0),
  providerName: z.string().min(1).max(120),
  providerNumber: z.string().max(40).optional(),
});
export type AddedRecord = z.infer<typeof AddedRecord>;

export async function readAddedCredit(): Promise<AddedRecord[]> {
  const raw = (await cookies()).get(CREDIT_COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed = z.array(AddedRecord).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data.slice(-MAX_ADDED) : [];
  } catch {
    return [];
  }
}

export function asLearningRecord(a: AddedRecord): LearningRecord {
  return {
    id: a.id,
    trusteeId: a.trusteeId,
    verb: "completed",
    objectType: "external_training",
    objectTitle: a.objectTitle,
    creditCategory: a.creditCategory,
    hours: a.hours,
    completedOffsetDays: a.completedOffsetDays,
    sourceSystem: "non_tasb_provider",
    providerId: null,
    enteredBy: "recordkeeper",
  };
}

export { AddedRecord as AddedRecordSchema };
