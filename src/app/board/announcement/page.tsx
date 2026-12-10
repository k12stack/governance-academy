import type { Metadata } from "next";
import Link from "next/link";
import { boardView, fullName, loadContext, OFFICE_LABEL } from "@/lib/views";
import { NotAvailable } from "@/components/NotAvailable";
import { BoardPicker } from "@/components/BoardPicker";
import { RecordNotice } from "@/components/Status";
import { PrintButton } from "@/components/PrintButton";
import { addYears, formatDay } from "@/lib/engine/dates";
import type { AnnualStanding } from "@/lib/engine/evaluate";

export const metadata: Metadata = { title: "Pre-election announcement" };

const GROUPS: Array<{ standing: AnnualStanding; one: string; many: string }> = [
  { standing: "completed", one: "has completed", many: "have completed" },
  { standing: "exceeded", one: "has exceeded", many: "have exceeded" },
  { standing: "deficient", one: "is deficient in", many: "are deficient in" },
];

const list = (names: string[]) =>
  names.length <= 2 ? names.join(" and ") : `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;

export default async function AnnouncementPage(props: PageProps<"/board/announcement">) {
  const sp = await props.searchParams;
  const ctx = await loadContext();
  if (!ctx.scope.canSeeAnnouncement) {
    return (
      <NotAvailable
        title="Pre-election announcement"
        note="The announcement report is for the board president, the district recordkeeper and the BDS director."
      />
    );
  }
  const board = boardView(ctx, typeof sp.district === "string" ? sp.district : null);
  if (!board) return <NotAvailable title="Pre-election announcement" note={ctx.scope.boardNote} />;

  const names = (s: AnnualStanding) => board.rows.filter((r) => r.standing === s).map((r) => fullName(r.trustee));
  const firstYear = board.rows.filter((r) => r.standing === "first_year");
  const anyDeficient = names("deficient").length > 0;
  const president = board.rows.find((r) => r.trustee.office === "president");

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-[0.9rem] uppercase tracking-wide text-ink-muted">Board of trustees, {board.district.name}</p>
        <h1 className="text-[2.1rem] font-semibold">Pre-election announcement</h1>
        <p className="max-w-3xl">
          At the last regular meeting before a trustee election, the board president announces each trustee&apos;s standing on
          required continuing education, measured at the anniversary of joining the board. Standing below is as of{" "}
          {formatDay(ctx.today)}.
        </p>
      </header>
      <BoardPicker districts={ctx.scope.districts} current={board.district.id} action="/board/announcement" />
      <RecordNotice />
      <div className="no-print">
        <PrintButton label="Print the announcement" />
      </div>

      <section aria-labelledby="standing" className="space-y-3">
        <h2 id="standing" className="text-[1.5rem] font-semibold">
          Standing by trustee
        </h2>
        <ul className="divide-y divide-rule rounded-lg border border-rule bg-surface">
          {board.rows.map((r) => (
            <li key={r.trustee.id} className="flex flex-wrap justify-between gap-2 p-3" data-testid={`standing-${r.trustee.id}`}>
              <span>
                {fullName(r.trustee)} <span className="text-ink-muted">({OFFICE_LABEL[r.trustee.office]})</span>
              </span>
              <span className={r.standing === "deficient" ? "font-semibold text-bad" : ""}>
                {r.standing === "first_year"
                  ? `First year, measured at ${formatDay(addYears(ctx.today + r.trustee.startOffsetDays, 1))}`
                  : r.standing === "deficient"
                    ? "Deficient"
                    : r.standing === "exceeded"
                      ? "Exceeded"
                      : "Completed"}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="minutes" className="space-y-3">
        <h2 id="minutes" className="text-[1.5rem] font-semibold">
          Wording for the minutes
        </h2>
        <blockquote className="space-y-2 rounded-lg border-l-4 border-accent bg-surface p-4 font-serif" data-testid="minutes-text">
          <p>
            {president ? `Board President ${fullName(president.trustee)}` : "The board president"} announced the continuing
            education status of each member of the {board.district.name} Board of Trustees, as of each member&apos;s anniversary
            of joining the board.
          </p>
          {GROUPS.map((g) => {
            const n = names(g.standing);
            if (n.length === 0) return null;
            return (
              <p key={g.standing}>
                {list(n)} {n.length === 1 ? g.one : g.many} the required continuing education.
              </p>
            );
          })}
          {firstYear.length > 0 ? (
            <p>
              {list(firstYear.map((r) => fullName(r.trustee)))} {firstYear.length === 1 ? "is" : "are"} in the first year of
              service, and {firstYear.length === 1 ? "that standing is" : "those standings are"} measured at the first anniversary.
            </p>
          ) : null}
        </blockquote>
        <p className="text-[0.9rem] text-ink-muted">Fictional names and districts. Edit the wording to match the board&apos;s minutes style.</p>
      </section>

      <section aria-labelledby="posting" className="space-y-2">
        <h2 id="posting" className="text-[1.5rem] font-semibold">
          Website posting
        </h2>
        {anyDeficient ? (
          <p className="rounded-lg border-l-4 border-bad bg-surface p-4" data-testid="posting-reminder">
            At least one trustee is deficient. The district posts the minutes of this announcement on its website within 10
            business days of the meeting and keeps them posted until every named trustee completes the training.
          </p>
        ) : (
          <p className="rounded-lg border-l-4 border-ok bg-surface p-4" data-testid="posting-reminder">
            No trustee is deficient, so no website posting is required for this announcement.
          </p>
        )}
        <p className="text-[0.9rem] text-ink-muted">
          Rule source: 19 TAC 61.1, listed on the <Link href="/rules">rules page</Link>.
        </p>
      </section>
    </div>
  );
}
