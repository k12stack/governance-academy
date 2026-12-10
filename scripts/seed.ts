/**
 * Loads the synthetic dataset into Supabase. Run with:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run seed
 * Safe to re-run on an empty database. It never deletes the ledger (append-only by trigger).
 */
import { createClient } from "@supabase/supabase-js";
import { generateDataset } from "../src/lib/seed/generate";
import { RULES } from "../src/lib/seed/rules";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
const data = generateDataset();

async function upsert(table: string, rows: object[], onConflict?: string) {
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await db.from(table).upsert(rows.slice(i, i + 500), onConflict ? { onConflict } : undefined);
    if (error) throw new Error(`${table}: ${error.message}`);
  }
  console.log(`${table}: ${rows.length}`);
}

async function main() {
  await upsert("regions", ["A", "B", "C", "D"].map((code) => ({ code, label: `Region ${code} (fictional)` })));
  await upsert("districts", data.districts.map((d) => ({ id: d.id, name: d.name, region: d.region, board_size: d.boardSize })));
  await upsert(
    "trustees",
    data.trustees.map((t) => ({ id: t.id, district_id: t.districtId, first_name: t.firstName, last_name: t.lastName, office: t.office, start_offset_days: t.startOffsetDays })),
  );
  await upsert("providers", data.providers.map((p) => ({ id: p.id, name: p.name, kind: p.kind, registration_number: p.registrationNumber })));
  await upsert("staff", data.staff.map((s) => ({ id: s.id, first_name: s.firstName, last_name: s.lastName, role: s.role, title: s.title })));
  await upsert("requirements", RULES.map((r) => ({ code: r.code })));
  await upsert(
    "requirement_versions",
    RULES.map((r) => ({
      code: r.code,
      title: r.title,
      audience: r.audience,
      window_kind: r.windowKind,
      window_days: r.windowDays,
      min_hours: r.minHours,
      credit_category: r.creditCategory,
      delivered_by: r.deliveredBy,
      notes: r.notes ?? null,
      assumption: r.assumption ?? null,
      effective_from: r.effectiveFrom,
      effective_to: r.effectiveTo,
      source_url: r.sourceUrl,
      verified_on: r.verifiedOn,
    })),
    "code,effective_from",
  );

  const { count } = await db.from("learning_records").select("id", { count: "exact", head: true });
  if ((count ?? 0) === 0) {
    await upsert(
      "learning_records",
      data.records.map((r) => ({
        id: r.id,
        trustee_id: r.trusteeId,
        verb: r.verb,
        object_type: r.objectType,
        object_title: r.objectTitle,
        credit_category: r.creditCategory,
        hours: r.hours,
        completed_offset_days: r.completedOffsetDays,
        source_system: r.sourceSystem,
        provider_id: r.providerId,
        entered_by: r.enteredBy,
      })),
    );
  } else {
    console.log(`learning_records: ${count} already present, left unchanged`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
