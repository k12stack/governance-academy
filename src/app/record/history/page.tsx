import type { Metadata } from "next";
import { loadContext, recordView, SOURCE_LABEL } from "@/lib/views";
import { NotAvailable } from "@/components/NotAvailable";
import { RecordHeader } from "@/components/RecordHeader";
import { RecordNotice } from "@/components/Status";
import { PrintButton } from "@/components/PrintButton";
import { formatDay } from "@/lib/engine/dates";
import { RULES } from "@/lib/seed/rules";

export const metadata: Metadata = { title: "Learning record" };

const CATEGORY_TITLE = new Map(RULES.map((r) => [r.creditCategory, r.title.replace(/ \((initial|annual|first year)\)$/, "")]));

export default async function HistoryPage(props: PageProps<"/record/history">) {
  const sp = await props.searchParams;
  const ctx = await loadContext();
  const view = recordView(ctx, typeof sp.trustee === "string" ? sp.trustee : null);
  if (!view) return <NotAvailable title="Learning record" note={ctx.scope.boardNote} />;

  const q = `trustee=${view.trustee.id}`;
  const total = view.records.reduce((t, r) => t + r.hours, 0);

  return (
    <div className="space-y-8">
      <RecordHeader view={view} current="/record/history" />
      <RecordNotice />

      <section aria-labelledby="timeline" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="timeline" className="text-[1.5rem] font-semibold">
            Learning record
          </h2>
          <div className="no-print flex flex-wrap gap-2">
            <PrintButton />
            <a className="inline-flex min-h-11 items-center rounded-md border border-rule px-3" href={`/record/export?format=csv&${q}`}>
              Download CSV
            </a>
            <a className="inline-flex min-h-11 items-center rounded-md border border-rule px-3" href={`/record/export?format=json&${q}`}>
              Download xAPI-style JSON
            </a>
          </div>
        </div>
        <p>
          {view.records.length} entries, {Math.round(total * 10) / 10} hours in all. Every entry shows where the credit came
          from and who delivered it.
        </p>
        <ol className="space-y-3">
          {view.records.map((r) => (
            <li key={r.id} className="rounded-lg border border-rule bg-surface p-4" data-testid="record-entry">
              <p className="text-[0.9rem] text-ink-muted">
                <time dateTime={new Date(r.day * 86_400_000).toISOString().slice(0, 10)}>{formatDay(r.day)}</time> ·{" "}
                {r.hours} {r.hours === 1 ? "hour" : "hours"}
              </p>
              <p className="font-semibold">{r.objectTitle}</p>
              <p className="text-[0.95rem]">Counts toward: {CATEGORY_TITLE.get(r.creditCategory) ?? r.creditCategory}</p>
              <p className="text-[0.95rem] text-ink-muted">
                {SOURCE_LABEL[r.sourceSystem]} · {r.providerName}
                {r.providerNumber ? ` · provider no. ${r.providerNumber}` : ""}
                {r.enteredBy === "recordkeeper" ? " · entered by the district recordkeeper" : ""}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
