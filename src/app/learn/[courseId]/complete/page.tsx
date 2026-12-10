import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CATEGORY_TITLE, loadContext } from "@/lib/views";
import { courseById } from "@/lib/lms/catalog";
import { submitEvaluation } from "@/app/learn/actions";

export const metadata: Metadata = { title: "Course complete" };

export const EVAL_QUESTIONS = [
  "The course was relevant to my work on the board.",
  "The lessons were clear.",
  "I can use what I learned at my next meeting.",
  "The course was easy to use, including on a phone.",
  "I would recommend this course to another trustee.",
];

export default async function CompletePage(props: PageProps<"/learn/[courseId]/complete">) {
  const { courseId } = await props.params;
  const sp = await props.searchParams;
  const course = courseById(courseId);
  if (!course) notFound();
  const ctx = await loadContext();
  const me = ctx.scope.selfTrusteeId;
  const completion = ctx.lms.completions.find((c) => c.trusteeId === me && c.courseId === course.id);
  if (!me || !completion) redirect(`/catalog/${course.id}`);
  const evaluated = ctx.lms.evaluations.some((e) => e.trusteeId === me && e.courseId === course.id);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-[2rem] font-semibold">You passed {course.title}</h1>
        <p data-testid="completion-message">
          {course.hours} {course.hours === 1 ? "hour" : "hours"} toward {CATEGORY_TITLE.get(course.creditCategory)} posted to your
          record. Nobody needs to report it.
        </p>
        <ul className="flex flex-wrap gap-x-4">
          <li>
            <Link className="inline-flex min-h-11 items-center" href={`/certificates/${completion.certId}`}>
              View your certificate
            </Link>
          </li>
          <li>
            <Link className="inline-flex min-h-11 items-center" href="/record">
              See your updated record
            </Link>
          </li>
        </ul>
      </header>

      <section aria-labelledby="evaluation" className="space-y-3">
        <h2 id="evaluation" className="text-[1.5rem] font-semibold">
          Course evaluation
        </h2>
        {sp.eval === "thanks" || evaluated ? (
          <p role="status" className="rounded-md border-l-4 border-ok bg-surface p-3">
            Thank you. Your answers go to the course team and the director&apos;s view.
          </p>
        ) : (
          <form action={submitEvaluation.bind(null, course.id)} className="space-y-4">
            <p>Five questions, one to five, where five is strongly agree. Optional, and it takes a minute.</p>
            {sp.eval === "missing" ? (
              <p role="alert" className="rounded-md border-l-4 border-bad bg-surface p-3">
                Please answer all five.
              </p>
            ) : null}
            {EVAL_QUESTIONS.map((q, i) => (
              <fieldset key={q} className="rounded-lg border border-rule bg-surface p-4">
                <legend className="px-1 font-semibold">{q}</legend>
                <div className="mt-2 flex flex-wrap gap-4">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <label key={v} className="flex min-h-11 items-center gap-2">
                      <input type="radio" name={`r${i}`} value={v} required className="size-6" />
                      {v}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            <button type="submit" className="min-h-11 rounded-md bg-accent px-4 font-semibold text-accent-ink">
              Send evaluation
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
