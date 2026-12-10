import type { NextRequest } from "next/server";
import { loadContext, recordView, fullName } from "@/lib/views";
import { isoFromDay } from "@/lib/engine/dates";

const VERB: Record<string, string> = {
  completed: "http://adlnet.gov/expapi/verbs/completed",
  attended: "http://adlnet.gov/expapi/verbs/attended",
  passed: "http://adlnet.gov/expapi/verbs/passed",
};

const csvCell = (v: string | number | null) => {
  const s = v === null ? "" : String(v);
  // Neutralize spreadsheet formulas and quote every cell.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

/** CSV or xAPI-style JSON export of one trustee's learning record. Synthetic data only. */
export async function GET(request: NextRequest) {
  const ctx = await loadContext();
  const view = recordView(ctx, request.nextUrl.searchParams.get("trustee"));
  if (!view) return new Response("Not available for this persona.", { status: 403 });
  const format = request.nextUrl.searchParams.get("format") === "json" ? "json" : "csv";
  const name = `governance-academy-demo-${view.trustee.id}`;
  const headers = { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" };

  if (format === "json") {
    const statements = view.records.map((r) => ({
      id: `urn:demo:statement:${r.id}`,
      actor: { objectType: "Agent", name: fullName(view.trustee), account: { homePage: "urn:demo:governance-academy", name: view.trustee.id } },
      verb: { id: VERB[r.verb], display: { "en-US": r.verb } },
      object: {
        objectType: "Activity",
        id: `urn:demo:activity:${r.creditCategory}:${r.id}`,
        definition: { name: { "en-US": r.objectTitle }, type: `urn:demo:type:${r.objectType}` },
      },
      result: { completion: true, extensions: { "urn:demo:credit-hours": r.hours } },
      context: {
        extensions: {
          "urn:demo:credit-category": r.creditCategory,
          "urn:demo:source-system": r.sourceSystem,
          "urn:demo:provider": r.providerName,
          "urn:demo:provider-number": r.providerNumber,
          "urn:demo:entered-by": r.enteredBy,
        },
      },
      timestamp: `${isoFromDay(r.day)}T00:00:00Z`,
    }));
    const body = { notice: "Synthetic demonstration data. Not a TASB product.", statements };
    return new Response(JSON.stringify(body, null, 2), {
      headers: { ...headers, "Content-Type": "application/json", "Content-Disposition": `attachment; filename="${name}.json"` },
    });
  }

  const rows = [
    ["date", "title", "credit_category", "hours", "verb", "source", "provider", "provider_number", "entered_by"],
    ...view.records.map((r) => [isoFromDay(r.day), r.objectTitle, r.creditCategory, r.hours, r.verb, r.sourceSystem, r.providerName, r.providerNumber, r.enteredBy]),
  ];
  const csv = `# Synthetic demonstration data. Not a TASB product.\n${rows.map((row) => row.map(csvCell).join(",")).join("\n")}\n`;
  return new Response(csv, {
    headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.csv"` },
  });
}
