import type { Metadata } from "next";
import Link from "next/link";
import { loadContext, recordView } from "@/lib/views";
import { NotAvailable } from "@/components/NotAvailable";
import { RecordHeader, startedOn } from "@/components/RecordHeader";
import { RecordNotice, StatusBadge } from "@/components/Status";
import { STATUS_LABEL, type Status } from "@/lib/engine/evaluate";
import { formatDay, addYears } from "@/lib/engine/dates";

export const metadata: Metadata = { title: "Requirements" };

const ORDER: Status[] = ["deficient", "due_soon", "in_progress", "not_yet_applicable", "complete", "exceeded"];

const JOURNEY = [
  { stage: "Discover", program: "Texas Trustee Institute", text: "Your role on your board" },
  { stage: "Enhance", program: "Board Officer Institute", text: "Your leadership on your board" },
  { stage: "Expand", program: "Leadership TASB", text: "Your leadership beyond your board" },
];

export default async function RecordPage(props: PageProps<"/record">) {
  const sp = await props.searchParams;
  const ctx = await loadContext();
  const trusteeParam = typeof sp.trustee === "string" ? sp.trustee : null;
  const view = recordView(ctx, trusteeParam);
  if (!view) {
    return (
      <NotAvailable
        title="Requirements"
        note={
          trusteeParam
            ? "This record isn't open to the persona you're viewing as."
            : "This persona doesn't have a trustee record of its own. " + ctx.scope.boardNote
        }
      />
    );
  }

  const { results } = view.evaluation;
  const sorted = [...results].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || (a.dueDay ?? 0) - (b.dueDay ?? 0));
  const counts = ORDER.map((s) => [s, results.filter((r) => r.status === s).length] as const).filter(([, n]) => n > 0);
  const next = sorted.find((r) => ["deficient", "due_soon", "in_progress"].includes(r.status));
  const startDay = ctx.today + view.trustee.startOffsetDays;
  const firstYear = ctx.today < addYears(startDay, 1);
  const stage = firstYear ? 0 : view.trustee.office === "member" ? 1 : 2;
  const q = view.isSelf ? "" : `?trustee=${view.trustee.id}`;

  return (
    <div className="space-y-8">
      <RecordHeader view={view} current="/record" />
      {sp.added && !view.isSelf ? (
        <p role="status" className="rounded-md border-l-4 border-ok bg-surface p-3" data-testid="credit-added">
          Credit added. The requirements below now include it.
        </p>
      ) : null}
      <RecordNotice />
      {ctx.scope.canEnterCredit ? (
        <p className="no-print">
          <Link href={`/board/credit?trustee=${view.trustee.id}`}>Add outside credit for {view.trustee.firstName}</Link>
        </p>
      ) : null}

      <section aria-labelledby="summary" className="space-y-3">
        <h2 id="summary" className="text-[1.5rem] font-semibold">
          Where things stand on {formatDay(ctx.today)}
        </h2>
        <p>
          In office since {startedOn(view, ctx.today)}. {results.length} requirements apply.
        </p>
        <ul className="flex flex-wrap gap-2" aria-label="Count by status">
          {counts.map(([s, n]) => (
            <li key={s} className="rounded-md border border-rule bg-surface px-3 py-1 text-[0.95rem]">
              {STATUS_LABEL[s]}: <strong>{n}</strong>
            </li>
          ))}
        </ul>
        {next ? (
          <div className="rounded-lg border-l-4 border-accent bg-accent-soft p-4">
            <p className="font-semibold">Next step: {next.rule.title}</p>
            <p>{next.nextStep}</p>
            <p className="mt-1">
              <Link href={`/pathways${q}#${next.code}`}>See a course that counts toward it</Link>
            </p>
          </div>
        ) : (
          <p className="rounded-lg border-l-4 border-ok bg-surface p-4">Everything that applies right now is met.</p>
        )}
      </section>

      <section aria-labelledby="ledger" className="space-y-3">
        <h2 id="ledger" className="text-[1.5rem] font-semibold">
          Requirement ledger
        </h2>
        <ul className="divide-y divide-rule rounded-lg border border-rule bg-surface">
          {sorted.map((r) => (
            <li key={r.code} className="grid gap-2 p-4 sm:grid-cols-[1fr_auto] sm:items-start" data-testid={`req-${r.code}`}>
              <div className="min-w-0 space-y-1">
                <h3 className="font-sans text-[1.05rem] font-semibold">{r.rule.title}</h3>
                <p className="text-[0.95rem] text-ink-muted">
                  {r.hoursEarned} of {r.hoursRequired} {r.hoursRequired === 1 ? "hour" : "hours"}
                  {r.dueDay !== null ? ` · due ${formatDay(r.dueDay)}` : ""}
                </p>
                <p className="text-[0.95rem]">{r.nextStep}</p>
              </div>
              <StatusBadge status={r.status} code={r.code} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="journey" className="space-y-3">
        <h2 id="journey" className="text-[1.5rem] font-semibold">
          The trustee journey
        </h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {JOURNEY.map((j, i) => (
            <li
              key={j.stage}
              aria-current={i === stage ? "step" : undefined}
              className={`rounded-lg border p-4 ${i === stage ? "border-2 border-accent bg-accent-soft" : "border-rule bg-surface"}`}
            >
              <p className="text-[0.85rem] text-ink-muted">
                Stage {i + 1}
                {i === stage ? " · suggested now" : ""}
              </p>
              <p className="font-serif text-[1.2rem] font-semibold">{j.stage}</p>
              <p>{j.text}</p>
              <p className="mt-1 text-[0.9rem] text-ink-muted">{j.program}</p>
            </li>
          ))}
        </ol>
        <p className="text-[0.9rem] text-ink-muted">
          Suggested because{" "}
          {firstYear
            ? "this is the first year in office."
            : view.trustee.office === "member"
              ? "the first year is done and board officer roles come next."
              : "this trustee already holds a board office."}{" "}
          <Link href={`/pathways${q}`}>Pathways</Link>
        </p>
      </section>
    </div>
  );
}
