import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import { RULES, type RequirementRule } from "./seed/rules";

/**
 * A live rule edit for the demo: change the minimum hours of one requirement and watch every trustee's
 * status change. There is no database (owner decision), so the edit lives in a cookie in this browser.
 * A production build would write a new versioned rule row with its own start date and source.
 */
export const RULE_EDIT_COOKIE = "ga_rule_edit";

const Edit = z.object({
  code: z.string().regex(/^[A-Z_]+$/),
  minHours: z.number().positive().max(20),
  by: z.string().max(40),
});
export type RuleEdit = z.infer<typeof Edit>;

/** Rules whose current version can be edited in the demo. */
export const EDITABLE_CODES = [...new Set(RULES.filter((r) => r.effectiveTo === null).map((r) => r.code))];

export async function readRuleEdit(): Promise<RuleEdit | null> {
  const raw = (await cookies()).get(RULE_EDIT_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = Edit.safeParse(JSON.parse(raw));
    return parsed.success && EDITABLE_CODES.includes(parsed.data.code) ? parsed.data : null;
  } catch {
    return null;
  }
}

/** The rule table with the demo edit applied to the current version of one rule. */
export function rulesWithEdit(edit: RuleEdit | null): RequirementRule[] {
  if (!edit) return RULES;
  return RULES.map((r) => (r.code === edit.code && r.effectiveTo === null ? { ...r, minHours: edit.minHours } : r));
}
