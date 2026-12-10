import type { Metadata } from "next";
import { RULES } from "@/lib/seed/rules";
import { loadContext } from "@/lib/views";
import { EDITABLE_CODES } from "@/lib/rule-edit";
import { inSentence } from "@/lib/personas";
import { resetRuleEdit, saveRuleEdit } from "./actions";
import { RecordNotice } from "@/components/Status";
import { dayFromIso, formatDay } from "@/lib/engine/dates";
import { DUE_SOON_DAYS, STATUS_LABEL } from "@/lib/engine/evaluate";

export const metadata: Metadata = { title: "Requirement rules" };

const AUDIENCE = {
  first_year: "First-year trustees",
  experienced: "Trustees past their first year",
  board_president: "Board presidents",
  all: "All trustees",
} as const;

function when(r: (typeof RULES)[number]): string {
  switch (r.windowKind) {
    case "days_from_start":
      return `Within ${r.windowDays} days of taking office`;
    case "first_year":
      return "By the first anniversary in office";
    case "annual_anniversary":
      return "Every year, measured from the anniversary of taking office";
    case "biennial_anniversary":
      return `First within ${r.windowDays} days, then every two years`;
    case "per_session":
      return "After each regular legislative session";
  }
}

const STATUS_HELP: Array<[keyof typeof STATUS_LABEL, string]> = [
  ["not_yet_applicable", "The requirement doesn't apply yet, for example a rule that starts later or a session not yet held."],
  ["in_progress", "The window is open and the hours aren't all in yet."],
  ["due_soon", `The due date is ${DUE_SOON_DAYS} days away or less and hours are still needed.`],
  ["complete", "The required hours are in for the current window."],
  ["exceeded", "More than the minimum hours of additional continuing education."],
  ["deficient", "A due date passed without the required hours. Late credit still counts once it's earned."],
];

export default async function RulesPage(props: PageProps<"/rules">) {
  const sp = await props.searchParams;
  const ctx = await loadContext();
  const rules = ctx.rules;
  const edit = ctx.ruleEdit;
  const canEdit = ctx.persona.id === "designer" || ctx.persona.id === "director";
  const codes = [...new Set(RULES.map((r) => r.code))];
  const titleOf = (code: string) => RULES.find((r) => r.code === code)?.title ?? code;
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-[2.1rem] font-semibold">Requirement rules</h1>
        <p className="max-w-3xl">
          Every status in the demo is worked out from this table. Each rule is stored as data with the public source it came
          from, so a rule change is a new row with a start date, not a code change.
        </p>
      </header>
      <RecordNotice />

      <section aria-labelledby="statuses" className="space-y-3">
        <h2 id="statuses" className="text-[1.5rem] font-semibold">
          What each status means
        </h2>
        <dl className="grid gap-2 sm:grid-cols-[12rem_1fr]">
          {STATUS_HELP.map(([s, text]) => (
            <div key={s} className="contents">
              <dt className="font-semibold">{STATUS_LABEL[s]}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="edit" aria-labelledby="edit-heading" className="scroll-mt-4 space-y-3 rounded-lg border border-rule bg-surface p-4">
        <h2 id="edit-heading" className="text-[1.5rem] font-semibold">
          Change a rule
        </h2>
        {edit ? (
          <p role="status" data-testid="rule-edit-status">
            {titleOf(edit.code)} now needs {edit.minHours} {edit.minHours === 1 ? "hour" : "hours"}, changed by the {inSentence(edit.by)} in
            this browser. Every record and board grid uses the new value.
          </p>
        ) : sp.edit === "reset" ? (
          <p role="status">The rules are back to the published values.</p>
        ) : (
          <p>When the Legislature or the State Board of Education changes a requirement, BDS edits one row and every status follows.</p>
        )}
        {sp.edit === "invalid" ? (
          <p role="alert" className="rounded-md border-l-4 border-bad p-3">
            Pick a rule and enter hours between 0.5 and 20.
          </p>
        ) : null}
        {canEdit ? (
          <div className="flex flex-wrap items-end gap-4">
            <form action={saveRuleEdit} className="flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1">
                Rule
                <select name="code" defaultValue={edit?.code ?? "CYBER"} className="min-h-11 rounded-md border border-rule bg-bg px-2">
                  {EDITABLE_CODES.map((c) => (
                    <option key={c} value={c}>
                      {titleOf(c)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                Minimum hours
                <input
                  name="minHours"
                  type="number"
                  min="0.5"
                  max="20"
                  step="0.5"
                  defaultValue={edit?.minHours ?? 2}
                  required
                  className="min-h-11 w-28 rounded-md border border-rule bg-bg px-2"
                />
              </label>
              <button type="submit" className="min-h-11 rounded-md bg-accent px-4 font-semibold text-accent-ink">
                Save rule change
              </button>
            </form>
            {edit ? (
              <form action={resetRuleEdit}>
                <button type="submit" className="min-h-11 rounded-md border border-rule px-4">
                  Undo the change
                </button>
              </form>
            ) : null}
          </div>
        ) : (
          <p className="text-[0.95rem] text-ink-muted">
            Switch to the instructional designer or the BDS director to try a rule change. It stays in this browser only.
          </p>
        )}
      </section>

      <section aria-labelledby="table" className="space-y-3">
        <h2 id="table" className="text-[1.5rem] font-semibold">
          The rules
        </h2>
        <ul className="space-y-3">
          {codes.map((code) => {
            const versions = rules.filter((r) => r.code === code).sort((a, b) => b.version - a.version);
            const current = versions[0];
            return (
              <li key={code} id={`rule-${code}`} className="scroll-mt-4 rounded-lg border border-rule bg-surface p-4">
                <h3 className="font-sans text-[1.1rem] font-semibold">{current.title}</h3>
                <dl className="mt-2 grid gap-x-4 gap-y-1 text-[0.95rem] sm:grid-cols-[10rem_1fr]">
                  <dt className="text-ink-muted">Who</dt>
                  <dd>{AUDIENCE[current.audience]}</dd>
                  <dt className="text-ink-muted">When</dt>
                  <dd>{when(current)}</dd>
                  <dt className="text-ink-muted">Hours</dt>
                  <dd>
                    {current.minHours}
                    {edit?.code === code ? " (changed in this browser for the demo)" : null}
                  </dd>
                  <dt className="text-ink-muted">Delivered by</dt>
                  <dd>{current.deliveredBy}</dd>
                  {current.notes ? (
                    <>
                      <dt className="text-ink-muted">Notes</dt>
                      <dd>{current.notes}</dd>
                    </>
                  ) : null}
                  {versions.length > 1 ? (
                    <>
                      <dt className="text-ink-muted">Versions</dt>
                      <dd>
                        <ul>
                          {versions.map((v) => (
                            <li key={v.version}>
                              Version {v.version}: from {formatDay(dayFromIso(v.effectiveFrom))}
                              {v.effectiveTo ? ` to ${formatDay(dayFromIso(v.effectiveTo))}` : " onward"}, {v.deliveredBy.toLowerCase()}
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </>
                  ) : (
                    <>
                      <dt className="text-ink-muted">In effect</dt>
                      <dd>From {formatDay(dayFromIso(current.effectiveFrom))}</dd>
                    </>
                  )}
                  {current.assumption ? (
                    <>
                      <dt className="text-ink-muted">Assumption</dt>
                      <dd>
                        {/^A\d+$/.test(current.assumption)
                          ? `Working assumption ${current.assumption}, kept until a source confirms it.`
                          : current.assumption}
                      </dd>
                    </>
                  ) : null}
                  <dt className="text-ink-muted">Source</dt>
                  <dd>
                    <a href={current.sourceUrl} rel="noopener noreferrer" target="_blank">
                      {current.sourceUrl.includes("tea.texas.gov") ? "19 TAC Chapter 61, Subchapter A (TEA)" : "TASB summary of trustee training"}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    , checked {formatDay(dayFromIso(current.verifiedOn))}
                  </dd>
                </dl>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
