import type { Metadata } from "next";
import Link from "next/link";
import { boardView, fullName, loadContext, OFFICE_LABEL } from "@/lib/views";
import { NotAvailable } from "@/components/NotAvailable";
import { BoardPicker } from "@/components/BoardPicker";
import { RecordNotice } from "@/components/Status";
import { RULES } from "@/lib/seed/rules";
import { STATUS_LABEL, type Status } from "@/lib/engine/evaluate";
import { formatDay } from "@/lib/engine/dates";

export const metadata: Metadata = { title: "Board" };

const MARK: Record<Status, string> = {
  not_yet_applicable: "○",
  in_progress: "◐",
  due_soon: "!",
  complete: "✓",
  exceeded: "✓+",
  deficient: "✕",
};
const TONE: Record<Status, string> = {
  not_yet_applicable: "text-ink-muted",
  in_progress: "text-accent",
  due_soon: "text-warn",
  complete: "text-ok",
  exceeded: "text-ok",
  deficient: "text-bad font-semibold",
};

export default async function BoardPage(props: PageProps<"/board">) {
  const sp = await props.searchParams;
  const ctx = await loadContext();
  const board = boardView(ctx, typeof sp.district === "string" ? sp.district : null);
  if (!board) return <NotAvailable title="Board" note={ctx.scope.boardNote} />;

  const codes = [...new Set(RULES.map((r) => r.code))].filter((c) => board.rows.some((row) => row.results.some((r) => r.code === c)));
  const titles = new Map(RULES.map((r) => [r.code, r.title]));
  const deficient = board.rows.filter((r) => r.standing === "deficient").length;
  const dueSoon = board.rows.filter((r) => r.results.some((x) => x.status === "due_soon")).length;
  const q = `?district=${board.district.id}`;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-[0.9rem] uppercase tracking-wide text-ink-muted">Board view</p>
        <h1 className="text-[2.1rem] font-semibold">{board.district.name}</h1>
        <p>
          {board.rows.length} trustees as of {formatDay(ctx.today)}. {deficient} deficient, {dueSoon} with something due in the
          next 30 days.
        </p>
        <p className="text-[0.95rem] text-ink-muted">{ctx.scope.boardNote}</p>
      </header>
      <BoardPicker districts={ctx.scope.districts} current={board.district.id} action="/board" />
      <RecordNotice />

      <nav aria-label="Board tasks" className="no-print">
        <ul className="flex flex-wrap gap-3">
          {ctx.scope.canEnterCredit ? (
            <li>
              <Link className="inline-flex min-h-11 items-center" href="/board/credit">
                Add outside credit
              </Link>
            </li>
          ) : null}
          {ctx.scope.canSeeAnnouncement ? (
            <li>
              <Link className="inline-flex min-h-11 items-center" href={`/board/announcement${q}`}>
                Pre-election announcement
              </Link>
            </li>
          ) : null}
        </ul>
      </nav>

      <div role="region" aria-labelledby="grid-caption" tabIndex={0} className="overflow-x-auto rounded-lg border border-rule bg-surface">
        <table className="min-w-full border-collapse text-[0.9rem]">
          <caption id="grid-caption" className="px-3 py-2 text-left font-semibold">
            Status by trustee and requirement (scroll sideways on small screens)
          </caption>
          <thead>
            <tr className="border-b border-rule">
              <th scope="col" className="sticky left-0 bg-surface px-3 py-2 text-left">
                Trustee
              </th>
              {codes.map((c) => (
                <th key={c} scope="col" className="min-w-28 px-2 py-2 text-left align-bottom font-semibold">
                  <Link href={`/rules#rule-${c}`}>{titles.get(c)}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {board.rows.map((row) => {
              const byCode = new Map(row.results.map((r) => [r.code, r]));
              return (
                <tr key={row.trustee.id} className="border-b border-rule last:border-0" data-testid={`board-row-${row.trustee.id}`}>
                  <th scope="row" className="sticky left-0 bg-surface px-3 py-2 text-left font-normal">
                    <Link href={`/record?trustee=${row.trustee.id}`}>{fullName(row.trustee)}</Link>
                    <span className="block text-[0.8rem] text-ink-muted">{OFFICE_LABEL[row.trustee.office]}</span>
                  </th>
                  {codes.map((c) => {
                    const r = byCode.get(c);
                    return (
                      <td key={c} className={`px-2 py-2 ${r ? TONE[r.status] : "text-ink-muted"}`}>
                        {r ? (
                          <>
                            <span aria-hidden="true">{MARK[r.status]} </span>
                            {STATUS_LABEL[r.status]}
                          </>
                        ) : (
                          <span>Does not apply</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
