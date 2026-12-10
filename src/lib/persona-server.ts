import "server-only";
import { cookies } from "next/headers";
import { getPersona, PERSONA_COOKIE, type Persona } from "./personas";

export async function currentPersona(): Promise<Persona> {
  const store = await cookies();
  return getPersona(store.get(PERSONA_COOKIE)?.value);
}
