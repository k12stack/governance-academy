import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORY_TITLE, loadContext } from "@/lib/views";
import { AUDIENCE_LABEL, CATALOG, FORMAT_LABEL, isPlayable, PROGRAM_LABEL, type Audience, type Program } from "@/lib/lms/catalog";
import { progressKey } from "@/lib/lms/state";
import { readDraft } from "@/lib/authoring/draft";

export const metadata: Metadata = { title: "Catalog" };

const select = "min-h-11 rounded-md border border-rule bg-surface px-2 text-ink";

export default async function CatalogPage(props: PageProps<"/catalog">) {
  const sp = await props.searchParams;
  const ctx = await loadContext();
  const program = typeof sp.program === "string" && sp.program in PROGRAM_LABEL ? (sp.program as Program) : null;
  const audience = typeof sp.audience === "string" && sp.audience in AUDIENCE_LABEL ? (sp.audience as Audience) : null;
  const playableOnly = sp.playable === "1";
  const items = CATALOG.filter(
    (c) => (!program || c.program === program) && (!audience || c.audience === audience || c.audience === "all") && (!playableOnly || isPlayable(c)),
  );
  const authored = await readDraft();
  const me = ctx.scope.selfTrusteeId;
  const done = new Set(ctx.lms.completions.filter((c) => c.trusteeId === me).map((c) => c.courseId));

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-[2.1rem] font-semibold">Catalog</h1>
        <p className="max-w-3xl">
          {CATALOG.length} courses and sessions with invented titles. Six are fully playable: finish one and the credit posts to
          your record with no reporting step.
        </p>
        {sp["trustee-only"] ? (
          <p role="status" className="rounded-md border-l-4 border-warn bg-surface p-3">
            Courses are taken as a trustee. Use View as to switch to a trustee persona.
          </p>
        ) : null}
      </header>

      {authored && authored.publishedVersion > 0 ? (
        <p className="rounded-md border-l-4 border-accent bg-surface p-3" data-testid="authored-in-catalog">
          New in this browser: <Link href="/author/preview">{authored.title}</Link>, version {authored.publishedVersion}, published from
          the authoring screen.
        </p>
      ) : null}

      <form method="get" className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col text-[0.9rem]">
          Program
          <select name="program" defaultValue={program ?? ""} className={select}>
            <option value="">All programs</option>
            {Object.entries(PROGRAM_LABEL).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-[0.9rem]">
          For
          <select name="audience" defaultValue={audience ?? ""} className={select}>
            <option value="">Everyone</option>
            {Object.entries(AUDIENCE_LABEL).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" name="playable" value="1" defaultChecked={playableOnly} className="size-6" />
          Playable only
        </label>
        <button type="submit" className="min-h-11 rounded-md border border-rule bg-surface px-3">
          Filter
        </button>
      </form>

      <p role="status">{items.length} shown.</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((c) => {
          const progress = me ? ctx.lms.progress[progressKey(me, c.id)] : undefined;
          return (
            <li key={c.id} className="flex flex-col gap-1 rounded-lg border border-rule bg-surface p-4" data-testid={`course-${c.id}`}>
              <h2 className="font-sans text-[1.1rem] font-semibold">
                <Link href={`/catalog/${c.id}`}>{c.title}</Link>
              </h2>
              <p className="text-[0.9rem] text-ink-muted">
                {PROGRAM_LABEL[c.program]} · {AUDIENCE_LABEL[c.audience]} · {FORMAT_LABEL[c.format]}
              </p>
              <p className="text-[0.95rem]">
                {c.hours} {c.hours === 1 ? "hour" : "hours"}, counts toward {CATEGORY_TITLE.get(c.creditCategory) ?? c.creditCategory}
              </p>
              <p className="text-[0.9rem] font-semibold">
                {done.has(c.id) ? "✓ Completed" : progress !== undefined ? "In progress" : isPlayable(c) ? "Playable in this demo" : "Card only"}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
