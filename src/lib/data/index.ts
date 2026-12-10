import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { generateDataset } from "../seed/generate";
import type { DemoDataset, District, Staff, Trustee } from "../types";
import type { Persona } from "../personas";

/**
 * The only module that reads demo data. Server-side only.
 * Uses Supabase when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set;
 * otherwise serves the same synthetic dataset from memory, so previews work without a database.
 */
let memory: DemoDataset | null = null;
let client: SupabaseClient | null = null;

function supabase(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  client ??= createClient(url, key, { auth: { persistSession: false } });
  return client;
}

/** The full demo dataset. Callers scope it with src/lib/access.ts before showing anything. */
export async function loadDataset(): Promise<DemoDataset> {
  const db = supabase();
  if (!db) {
    memory ??= generateDataset();
    return memory;
  }
  const [districts, trustees, records, providers, staff] = await Promise.all([
    db.from("districts").select("id, name, region, board_size"),
    db.from("trustees").select("id, district_id, first_name, last_name, office, start_offset_days"),
    db.from("learning_records").select("*"),
    db.from("providers").select("id, name, kind, registration_number"),
    db.from("staff").select("id, first_name, last_name, role, title"),
  ]);
  for (const r of [districts, trustees, records, providers, staff]) {
    if (r.error) throw new Error(`Data load failed: ${r.error.message}`);
  }
  return {
    districts: districts.data!.map((d) => ({ id: d.id, name: d.name, region: d.region, boardSize: d.board_size })),
    trustees: trustees.data!.map((t) => ({
      id: t.id,
      districtId: t.district_id,
      firstName: t.first_name,
      lastName: t.last_name,
      office: t.office,
      startOffsetDays: t.start_offset_days,
    })),
    records: records.data!.map((r) => ({
      id: r.id,
      trusteeId: r.trustee_id,
      verb: r.verb,
      objectType: r.object_type,
      objectTitle: r.object_title,
      creditCategory: r.credit_category,
      hours: Number(r.hours),
      completedOffsetDays: r.completed_offset_days,
      sourceSystem: r.source_system,
      providerId: r.provider_id,
      enteredBy: r.entered_by,
    })),
    providers: providers.data!.map((p) => ({ id: p.id, name: p.name, kind: p.kind, registrationNumber: p.registration_number })),
    staff: staff.data!.map((s) => ({ id: s.id, firstName: s.first_name, lastName: s.last_name, role: s.role, title: s.title })),
  };
}

export type PersonaContext =
  | { kind: "trustee"; trustee: Trustee; district: District }
  | { kind: "district"; district: District; trusteeCount: number }
  | { kind: "staff"; staff: Staff; districtCount: number; trusteeCount: number };

/** Resolves the persona to its record, scoped to what that persona may see. */
export async function getPersonaContext(persona: Persona): Promise<PersonaContext> {
  const data = await loadDataset();
  if (persona.binding === "trustee") {
    const trustee = data.trustees.find((t) => t.id === persona.subjectId);
    if (!trustee) throw new Error(`Persona subject ${persona.subjectId} missing from dataset`);
    const district = data.districts.find((d) => d.id === trustee.districtId)!;
    return { kind: "trustee", trustee, district };
  }
  if (persona.binding === "district") {
    const district = data.districts.find((d) => d.id === persona.subjectId)!;
    return { kind: "district", district, trusteeCount: data.trustees.filter((t) => t.districtId === district.id).length };
  }
  const staff = data.staff.find((s) => s.id === persona.subjectId)!;
  return { kind: "staff", staff, districtCount: data.districts.length, trusteeCount: data.trustees.length };
}

export function dataMode(): "supabase" | "memory" {
  return supabase() ? "supabase" : "memory";
}
