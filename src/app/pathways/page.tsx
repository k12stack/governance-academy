import Link from "next/link";
import type { Metadata } from "next";
import { CATALOG, isPlayable } from "@/lib/lms/catalog";
import { loadContext, recordView } from "@/lib/views";
import { NotAvailable } from "@/components/NotAvailable";
import { RecordHeader } from "@/components/RecordHeader";
import { RecordNotice, StatusBadge } from "@/components/Status";
import { PROVIDERS, sourceFor, TITLES } from "@/lib/seed/generate";
import { addYears, formatDay } from "@/lib/engine/dates";
import type { RequirementResult } from "@/lib/engine/evaluate";

export const metadata: Metadata = { title: "Pathways" };

const OPEN = new Set(["deficient", "due_soon", "in_progress"]);
const PRIORITY = ["deficient", "due_soon", "in_progress"];

const providerName = (id: string) => PROVIDERS.find((p) => p.id === id)?.name ?? "A registered provider";

function because(r: RequirementResult, today: number): string {
  const left = Math.max(0, Math.round((r.hoursRequired - r.hoursEarned) * 100) / 100);
  const hours = `${left} ${left === 1 ? "hour" : "hours"}`;
  if (r.status === "deficient") {
    return `${r.rule.title} was due ${r.dueDay !== null ? formatDay(r.dueDay) : "earlier"} and still needs ${hours}. Late credit still counts toward it.`;
  }
  if (r.status === "due_soon" && r.dueDay !== null) {
    return `${r.rule.title} is due ${formatDay(r.dueDay)}, ${r.dueDay - today} days from now, and needs ${hours}.`;
  }
  return `${r.rule.title} needs ${hours}${r.dueDay !== null ? ` by ${formatDay(r.dueDay)}` : ""}.`;
}

const GROWTH = [
  {
    stage: "Discover",
    program: "Texas Trustee Institute",
    why: "A first-year trustee is learning the role and the board's work.",
  },
  {
    stage: "Enhance",
    program: "Board Officer Institute",
    why: "After the first year, officer roles and running effective meetings come next.",
  },
  {
    stage: "Expand",
    program: "Leadership TASB",
    why: "Trustees who already hold a board office can build leadership beyond their own board.",
  },
];

export default async function PathwaysPage(props: PageProps<"/pathways">) {
  const sp = await props.searchParams;
  const ctx = await loadContext();
  const view = recordView(ctx, typeof sp.trustee === "string" ? sp.trustee : null);
  if (!view) return <NotAvailable title="Pathways" note={ctx.scope.boardNote} />;

  const open = view.evaluation.results
    .filter((r) => OPEN.has(r.status))
    .sort((a, b) => PRIORITY.indexOf(a.status) - PRIORITY.indexOf(b.status) || (a.dueDay ?? 0) - (b.dueDay ?? 0));
  const startDay = ctx.today + view.trustee.startOffsetDays;
  const stage = ctx.today < addYears(startDay, 1) ? 0 : view.trustee.office === "member" ? 1 : 2;

  return (
    <div className="space-y-8">
      <RecordHeader view={view} current="/pathways" />
      <RecordNotice />

      <section aria-labelledby="required" className="space-y-3">
        <h2 id="required" className="text-[1.5rem] font-semibold">
          Required next
        </h2>
        {open.length === 0 ? (
          <p>Nothing required is open right now. The growth pathway below is the next step.</p>
        ) : (
          <ol className="space-y-3">
            {open.map((r) => {
              const src = sourceFor(r.rule.creditCategory);
              return (
                <li key={r.code} id={r.code} className="scroll-mt-4 rounded-lg border border-rule bg-surface p-4" data-testid={`pathway-${r.code}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-sans text-[1.1rem] font-semibold">{TITLES[r.rule.creditCategory] ?? r.rule.title}</h3>
                    <StatusBadge status={r.status} code={r.code} />
                  </div>
                  <p className="text-[0.95rem] text-ink-muted">
                    Counts toward {r.rule.title} · {providerName(src.provider)}
                  </p>
                  <p className="mt-1">
                    <strong>Recommended because</strong> {because(r, ctx.today)}
                  </p>
                  <p className="mt-1 text-[0.9rem] text-ink-muted">Delivered by: {r.rule.deliveredBy}.</p>
                  {CATALOG.filter((c) => isPlayable(c) && c.creditCategory === r.rule.creditCategory).map((c) => (
                    <p key={c.id} className="mt-2">
                      <Link className="inline-flex min-h-11 items-center font-semibold" href={`/catalog/${c.id}`}>
                        Take {c.title} online ({c.hours} {c.hours === 1 ? "hour" : "hours"})
                      </Link>
                    </p>
                  ))}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section aria-labelledby="growth" className="space-y-3">
        <h2 id="growth" className="text-[1.5rem] font-semibold">
          Growth beyond the requirements
        </h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {GROWTH.map((g, i) => (
            <li
              key={g.stage}
              aria-current={i === stage ? "step" : undefined}
              className={`rounded-lg border p-4 ${i === stage ? "border-2 border-accent bg-accent-soft" : "border-rule bg-surface"}`}
            >
              <p className="text-[0.85rem] text-ink-muted">
                Stage {i + 1}
                {i === stage ? " · suggested now" : ""}
              </p>
              <p className="font-serif text-[1.2rem] font-semibold">{g.program}</p>
              <p className="text-[0.95rem]">
                {i === stage ? <strong>Recommended because </strong> : null}
                {g.why}
              </p>
            </li>
          ))}
        </ol>
        <p className="text-[0.9rem] text-ink-muted">
          Programs are named as Board Development Services describes them publicly. Course titles in this demo are fictional.
        </p>
      </section>
    </div>
  );
}
