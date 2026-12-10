"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { currentPersona } from "@/lib/persona-server";
import { EDITABLE_CODES, RULE_EDIT_COOKIE } from "@/lib/rule-edit";

const EDITORS = new Set(["designer", "director"]);

const Form = z.object({
  code: z.string().refine((c) => EDITABLE_CODES.includes(c)),
  minHours: z.coerce.number().positive().max(20),
});

/** Change one rule's minimum hours for this browser, to show every status updating from one row. */
export async function saveRuleEdit(formData: FormData) {
  const persona = await currentPersona();
  if (!EDITORS.has(persona.id)) redirect("/rules");
  const parsed = Form.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/rules?edit=invalid#edit");
  (await cookies()).set(RULE_EDIT_COOKIE, JSON.stringify({ ...parsed.data, by: persona.label }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  redirect(`/rules?edit=saved#rule-${parsed.data.code}`);
}

export async function resetRuleEdit() {
  (await cookies()).delete(RULE_EDIT_COOKIE);
  redirect("/rules?edit=reset#edit");
}
