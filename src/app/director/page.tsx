import type { Metadata } from "next";
import Link from "next/link";
import { loadContext } from "@/lib/views";
import { evaluateTrustee } from "@/lib/engine/dataset";
import { CATALOG, courseById, PROGRAM_LABEL, type Program } from "@/lib/lms/catalog";
import { NotAvailable } from "@/components/NotAvailable";
import { RecordNotice } from "@/components/Status";
import { EVAL_QUESTIONS } from "@/lib/lms/evaluation";
import {
  BUDGET_LINES,
  CAPACITY,
  CAPACITY_WEEKS,
  COURSE_FUNNEL,
  NEEDS,
  PARTICIPATION,
  SEEDED_EVALUATIONS,
  TARGETS,
  YEAR_ELAPSED_PCT,
} from "@/lib/seed/director";
import type { RegionCode } from "@/lib/types";
import { formatDay } from "@/lib/engine/dates";

export const metadata: Metadata = { title: "Director's view" };

const REGIONS: RegionCode[] = ["A", "B", "C", "D"];
const PROGRAMS: Program[] = ["tti", "boi", "ltasb", "olc"];
const round1 = (n: number) => Math.round(n * 10) / 10;

function Bar({ value, max = 100, mark }: { value: number; max?: number; mark?: number }) {
  return (
    <span aria-hidden="true" className="relative inline-block h-3 w-32 rounded-sm border border-rule bg-surface-muted align-middle">
      <span className="absolute inset-y-0 left-0 bg-accent" style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
      {mark !== undefined ? <span className="absolute inset-y-[-3px] w-0.5 bg-ink" style={{ left: `${(mark / max) * 100}%` }} /> : null}
    </span>
  );
}

export default async function DirectorPage() {
  const ctx = await loadContext();
  if (ctx.persona.id !== "director") {
    return (
      <NotAvailable
        title="Director's view"
        note="This screen is for the BDS director. It brings member needs, program results, targets and the budget onto one page."
      />
    );
  }

  // Requirement status across every trustee, from the same engine and rules as the trustee's own record.
  const evals = ctx.ds.trustees.map((t) => evaluateTrustee(ctx.ds, t, ctx.today, ctx.addedRecords, ctx.rules));
  const regionOf = new Map(ctx.ds.districts.map((d) => [d.id, d.region]));
  const byRegion = REGIONS.map((region) => {
    const rows = evals.filter((e) => regionOf.get(e.trustee.districtId) === region);
    return {
      region,
      trustees: rows.length,
      deficient: rows.filter((e) => e.results.some((r) => r.status === "deficient")).length,
      dueSoon: rows.filter((e) => e.results.some((r) => r.status === "due_soon")).length,
    };
  });
  const clean = evals.filter((e) => !e.results.some((r) => r.status === "deficient")).length;
  const cleanPct = Math.round((clean / evals.length) * 100);

  const nearing = ctx.ds.districts
    .map((d) => {
      const items = evals
        .filter((e) => e.trustee.districtId === d.id)
        .flatMap((e) => e.results.filter((r) => r.status === "due_soon" && r.dueDay !== null));
      const soonest = items.reduce<number | null>((m, r) => (m === null || (r.dueDay as number) < m ? (r.dueDay as number) : m), null);
      return { district: d, count: items.length, soonest };
    })
    .filter((x) => x.count > 0)
    .sort((a, b) => (a.soonest ?? 0) - (b.soonest ?? 0));

  // Course results: synthetic year-to-date plus anything finished or rated in this browser.
  const finishedHere = (id: string) => ctx.lms.completions.filter((c) => c.courseId === id).length;
  const courseRows = Object.entries(COURSE_FUNNEL).map(([id, f]) => {
    const seeded = SEEDED_EVALUATIONS[id];
    const local = ctx.lms.evaluations.filter((e) => e.courseId === id);
    const responses = seeded.responses + local.length;
    const means = seeded.means.map((m, i) => (m * seeded.responses + local.reduce((s, e) => s + e.ratings[i], 0)) / responses);
    return {
      id,
      title: courseById(id)?.title ?? id,
      started: f.started + finishedHere(id),
      finished: f.finished + finishedHere(id),
      responses,
      means,
      overall: means.reduce((s, m) => s + m, 0) / means.length,
    };
  });
  const started = courseRows.reduce((s, r) => s + r.started, 0);
  const finished = courseRows.reduce((s, r) => s + r.finished, 0);
  const allResponses = courseRows.reduce((s, r) => s + r.responses, 0);
  const evalAvg = courseRows.reduce((s, r) => s + r.overall * r.responses, 0) / allResponses;
  const questionMeans = EVAL_QUESTIONS.map(
    (_, i) => courseRows.reduce((s, r) => s + r.means[i] * r.responses, 0) / allResponses,
  );
  const computed: Record<string, number> = {
    "Trustees with no requirement deficient": cleanPct,
    "Course finishes, as a share of starts": Math.round((finished / started) * 100),
    "Average course evaluation": round1(evalAvg),
  };

  const consultants = ctx.ds.staff.filter((s) => CAPACITY[s.id]);

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <h1 className="text-[2.1rem] font-semibold">Director&apos;s view</h1>
        <p className="max-w-3xl">
          Member needs, program results, targets and the budget on one screen, answered from the platform&apos;s own data. All
          figures are synthetic. Requirement counts come from the same rules and records a trustee sees.
        </p>
        <p className="text-[0.95rem] text-ink-muted">As of {formatDay(ctx.today)}.</p>
      </header>

      <section aria-labelledby="targets" className="space-y-3">
        <h2 id="targets" className="text-[1.5rem] font-semibold">
          Targets and actuals
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2" data-testid="targets">
          {TARGETS.map((t) => {
            const actual = t.source === "computed" ? computed[t.label] : (t.synthetic as number);
            const met = actual >= t.target;
            return (
              <li key={t.label} className="rounded-lg border border-rule bg-surface p-4">
                <p className="font-semibold">{t.label}</p>
                <p className="mt-1 text-[1.4rem]">
                  {actual}
                  {t.unit === "%" ? "%" : " of 5"}{" "}
                  <span className="text-[1rem] text-ink-muted">
                    against a target of {t.target}
                    {t.unit === "%" ? "%" : ""}
                  </span>
                </p>
                <p className="text-[0.95rem]">{met ? "On target" : "Below target"}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="needs" className="space-y-3">
        <h2 id="needs" className="text-[1.5rem] font-semibold">
          What members are asking for
        </h2>
        <p className="max-w-3xl text-[0.95rem] text-ink-muted">
          Themes from synthetic evaluation comments, help requests and consultant notes, each matched to a course or marked as a
          gap.
        </p>
        <ol className="space-y-3" data-testid="needs">
          {NEEDS.map((n) => {
            const course = n.courseId ? courseById(n.courseId) : null;
            return (
              <li key={n.theme} className="rounded-lg border border-rule bg-surface p-4">
                <p className="font-semibold">{n.theme}</p>
                <p className="text-[0.95rem] text-ink-muted">
                  {n.mentions} mentions, from {n.heardFrom}
                </p>
                <p className="mt-1">
                  {n.proposal}
                  {course ? (
                    <>
                      {" "}
                      <Link href={`/catalog/${course.id}`}>{course.title}</Link>
                    </>
                  ) : null}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="status" className="space-y-3">
        <h2 id="status" className="text-[1.5rem] font-semibold">
          Requirement status by region
        </h2>
        <RecordNotice />
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-labelledby="status">
          <table className="w-full min-w-[28rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-rule">
                <th scope="col" className="py-2 pr-4">Region</th>
                <th scope="col" className="py-2 pr-4">Trustees</th>
                <th scope="col" className="py-2 pr-4">With a deficiency</th>
                <th scope="col" className="py-2 pr-4">With something due in 30 days</th>
              </tr>
            </thead>
            <tbody>
              {byRegion.map((r) => (
                <tr key={r.region} className="border-b border-rule">
                  <th scope="row" className="py-2 pr-4 font-normal">
                    Region {r.region}
                  </th>
                  <td className="py-2 pr-4">{r.trustees}</td>
                  <td className="py-2 pr-4">{r.deficient}</td>
                  <td className="py-2 pr-4">{r.dueSoon}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 className="font-sans text-[1.15rem] font-semibold">Deadlines in the next 30 days</h3>
        {nearing.length === 0 ? (
          <p>Nothing is due in the next 30 days.</p>
        ) : (
          <ul className="list-disc space-y-1 pl-6">
            {nearing.map((n) => (
              <li key={n.district.id}>
                {n.district.name} (region {n.district.region}): {n.count} {n.count === 1 ? "requirement" : "requirements"} due,
                the first on {formatDay(n.soonest as number)}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="participation" className="space-y-3">
        <h2 id="participation" className="text-[1.5rem] font-semibold">
          Participation by region and program
        </h2>
        <p className="text-[0.95rem] text-ink-muted">Enrollments this program year, synthetic and at demo scale.</p>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-labelledby="participation">
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-rule">
                <th scope="col" className="py-2 pr-4">Region</th>
                {PROGRAMS.map((p) => (
                  <th key={p} scope="col" className="py-2 pr-4">
                    {PROGRAM_LABEL[p]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {REGIONS.map((r) => (
                <tr key={r} className="border-b border-rule">
                  <th scope="row" className="py-2 pr-4 font-normal">
                    Region {r}
                  </th>
                  {PROGRAMS.map((p) => (
                    <td key={p} className="py-2 pr-4">
                      {PARTICIPATION[r][p]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="courses" className="space-y-3">
        <h2 id="courses" className="text-[1.5rem] font-semibold">
          Course completion and evaluations
        </h2>
        <p className="text-[0.95rem] text-ink-muted">
          Synthetic year-to-date figures, plus any course finished or rated in this browser. Evaluations are on a scale of one to
          five.
        </p>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-labelledby="courses">
          <table className="w-full min-w-[36rem] border-collapse text-left" data-testid="course-results">
            <thead>
              <tr className="border-b border-rule">
                <th scope="col" className="py-2 pr-4">Course</th>
                <th scope="col" className="py-2 pr-4">Started</th>
                <th scope="col" className="py-2 pr-4">Finished</th>
                <th scope="col" className="py-2 pr-4">Evaluations</th>
                <th scope="col" className="py-2 pr-4">Average</th>
              </tr>
            </thead>
            <tbody>
              {courseRows.map((r) => (
                <tr key={r.id} className="border-b border-rule">
                  <th scope="row" className="py-2 pr-4 font-normal">
                    <Link href={`/catalog/${r.id}`}>{r.title}</Link>
                  </th>
                  <td className="py-2 pr-4">{r.started}</td>
                  <td className="py-2 pr-4">{r.finished}</td>
                  <td className="py-2 pr-4">{r.responses}</td>
                  <td className="py-2 pr-4">{round1(r.overall)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 className="font-sans text-[1.15rem] font-semibold">Evaluation answers across all courses</h3>
        <ul className="space-y-1">
          {EVAL_QUESTIONS.map((q, i) => (
            <li key={q}>
              {q} <strong>{round1(questionMeans[i])}</strong>
            </li>
          ))}
        </ul>
        <p className="text-[0.95rem] text-ink-muted">
          {CATALOG.length} items in the catalog. Course teams see their own evaluations the same way.
        </p>
      </section>

      <section aria-labelledby="budget" className="space-y-3">
        <h2 id="budget" className="text-[1.5rem] font-semibold">
          Division budget against plan
        </h2>
        <p className="text-[0.95rem] text-ink-muted">
          Spent to date as a percent of each line&apos;s plan, synthetic. The year is {YEAR_ELAPSED_PCT}% over; the dark mark on
          each bar shows that point. This demo shows no dollar amounts.
        </p>
        <ul className="space-y-2" data-testid="budget">
          {BUDGET_LINES.map((b) => (
            <li key={b.line} className="flex flex-wrap items-center gap-3">
              <span className="w-64">{b.line}</span>
              <Bar value={b.pctOfPlan} mark={YEAR_ELAPSED_PCT} />
              <span>
                {b.pctOfPlan}% of plan
                {b.pctOfPlan > YEAR_ELAPSED_PCT + 5 ? ", ahead of the year" : b.pctOfPlan < YEAR_ELAPSED_PCT - 5 ? ", behind the year" : ", on pace"}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="capacity" className="space-y-3">
        <h2 id="capacity" className="text-[1.5rem] font-semibold">
          Consultant capacity, next {CAPACITY_WEEKS} weeks
        </h2>
        <p className="text-[0.95rem] text-ink-muted">
          Days assigned out of days available, synthetic. Capacity and assignments only; the platform keeps no individual
          scores or rankings.
        </p>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-labelledby="capacity">
          <table className="w-full min-w-[32rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-rule">
                <th scope="col" className="py-2 pr-4">Consultant</th>
                {Array.from({ length: CAPACITY_WEEKS }, (_, i) => (
                  <th key={i} scope="col" className="py-2 pr-4">
                    Week of {formatDay(ctx.today + 7 * i)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {consultants.map((s) => (
                <tr key={s.id} className="border-b border-rule">
                  <th scope="row" className="py-2 pr-4 font-normal">
                    {s.firstName} {s.lastName}
                  </th>
                  {CAPACITY[s.id].map((w, i) => (
                    <td key={i} className="py-2 pr-4">
                      {w.assigned} of {w.available} days{w.assigned >= w.available ? ", full" : ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
