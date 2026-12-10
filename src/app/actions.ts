"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PERSONAS, PERSONA_COOKIE } from "@/lib/personas";

export async function setPersona(formData: FormData) {
  const id = String(formData.get("persona") ?? "");
  if (!PERSONAS.some((p) => p.id === id)) return;
  const store = await cookies();
  store.set(PERSONA_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/");
}
