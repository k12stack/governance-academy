"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { loadContext } from "@/lib/views";
import { CREDIT_COOKIE, MAX_ADDED, readAddedCredit, type AddedRecord } from "@/lib/added-credit";
import { dayFromIso } from "@/lib/engine/dates";
import { RULES } from "@/lib/seed/rules";

const CATEGORIES = new Set(RULES.map((r) => r.creditCategory));

const Form = z.object({
  trusteeId: z.string(),
  creditCategory: z.string().refine((c) => CATEGORIES.has(c)),
  objectTitle: z.string().trim().min(1).max(120),
  hours: z.coerce.number().positive().max(40),
  completedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  providerName: z.string().trim().min(1).max(120),
  providerNumber: z.string().trim().max(40).optional(),
});

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24,
};

/** Adds one outside-provider record for a trustee on the recordkeeper's board. Demo only: kept in a cookie. */
export async function addCredit(formData: FormData) {
  const ctx = await loadContext();
  if (!ctx.scope.canEnterCredit) redirect("/board");
  const parsed = Form.safeParse(Object.fromEntries(formData));
  if (!parsed.success || !ctx.scope.trusteeIds.has(parsed.data.trusteeId)) redirect("/board/credit?error=1");
  const f = parsed.data;
  const offset = dayFromIso(f.completedOn) - ctx.today;
  if (offset > 0 || offset < -3650) redirect("/board/credit?error=date");

  const existing = await readAddedCredit();
  const next = existing.reduce((m, a) => Math.max(m, Number(a.id.slice(6))), 0) + 1;
  const record: AddedRecord = {
    id: `added-${next}`,
    trusteeId: f.trusteeId,
    objectTitle: f.objectTitle,
    creditCategory: f.creditCategory,
    hours: f.hours,
    completedOffsetDays: offset,
    providerName: f.providerName,
    ...(f.providerNumber ? { providerNumber: f.providerNumber } : {}),
  };
  (await cookies()).set(CREDIT_COOKIE, JSON.stringify([...existing, record].slice(-MAX_ADDED)), COOKIE_OPTIONS);
  redirect(`/record?trustee=${f.trusteeId}&added=1`);
}

export async function clearCredit() {
  const ctx = await loadContext();
  if (!ctx.scope.canEnterCredit) redirect("/board");
  (await cookies()).delete(CREDIT_COOKIE);
  redirect("/board/credit?cleared=1");
}
