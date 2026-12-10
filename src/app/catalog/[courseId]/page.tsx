import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORY_TITLE, loadContext } from "@/lib/views";
import { AUDIENCE_LABEL, COMPETENCIES, courseById, FORMAT_LABEL, isPlayable, PROGRAM_LABEL } from "@/lib/lms/catalog";
import { progressKey } from "@/lib/lms/state";
import { startCourse } from "@/app/learn/actions";
import { RULES } from "@/lib/seed/rules";

export async function generateMetadata(props: PageProps<"/catalog/[courseId]">): Promise<Metadata> {
  const { courseId } = await props.params;
  return { title: courseById(courseId)?.title ?? "Course" };
}

export default async function CoursePage(props: PageProps<"/catalog/[courseId]">) {
  const { courseId } = await props.params;
  const course = courseById(courseId);
  if (!course) notFound();
  const ctx = await loadContext();
  const me = ctx.scope.selfTrusteeId;
  const completion = ctx.lms.completions.find((c) => c.trusteeId === me && c.courseId === course.id);
  const progress = me ? ctx.lms.progress[progressKey(me, course.id)] : undefined;
  const missing = course.prerequisites.filter((p) => !ctx.lms.completions.some((c) => c.trusteeId === me && c.courseId === p));
  const ruleCode = RULES.find((r) => r.creditCategory === course.creditCategory)?.code;

  return (
    <div className="max-w-3xl space-y-6">
      <p>
        <Link href="/catalog">Back to the catalog</Link>
      </p>
      <header className="space-y-2">
        <p className="text-[0.9rem] uppercase tracking-wide text-ink-muted">{PROGRAM_LABEL[course.program]}</p>
        <h1 className="text-[2.1rem] font-semibold">{course.title}</h1>
        <p className="text-[1.1rem]">{course.summary}</p>
      </header>

      <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-[12rem_1fr]">
        <dt className="text-ink-muted">Credit</dt>
        <dd>
          {course.hours} {course.hours === 1 ? "hour" : "hours"}, counts toward{" "}
          {ruleCode ? <Link href={`/rules#rule-${ruleCode}`}>{CATEGORY_TITLE.get(course.creditCategory)}</Link> : course.creditCategory}
        </dd>
        <dt className="text-ink-muted">For</dt>
        <dd>{AUDIENCE_LABEL[course.audience]}</dd>
        <dt className="text-ink-muted">Format</dt>
        <dd>{FORMAT_LABEL[course.format]}</dd>
        <dt className="text-ink-muted">Prerequisites</dt>
        <dd>
          {course.prerequisites.length === 0
            ? "None"
            : course.prerequisites.map((p) => (
                <Link key={p} href={`/catalog/${p}`}>
                  {courseById(p)?.title}
                </Link>
              ))}
        </dd>
        <dt className="text-ink-muted">Competencies</dt>
        <dd>{course.competencies.map((c) => COMPETENCIES[c]).join(", ")}</dd>
        <dt className="text-ink-muted">Version</dt>
        <dd>{course.version}</dd>
      </dl>

      {course.objectives.length > 0 ? (
        <section aria-labelledby="objectives" className="space-y-2">
          <h2 id="objectives" className="text-[1.4rem] font-semibold">
            You will be able to
          </h2>
          <ul className="list-disc space-y-1 pl-6">
            {course.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {isPlayable(course) ? (
        <section aria-labelledby="lessons" className="space-y-3">
          <h2 id="lessons" className="text-[1.4rem] font-semibold">
            Lessons
          </h2>
          <ol className="list-decimal space-y-1 pl-6">
            {course.lessons.map((l, i) => (
              <li key={l.title}>
                {l.title} <span className="text-ink-muted">({l.kind === "check" ? "knowledge check" : l.kind}, {l.minutes} min)</span>
                {progress !== undefined && progress > i ? " ✓" : ""}
              </li>
            ))}
          </ol>
          {!me ? (
            <p className="rounded-md border-l-4 border-warn bg-surface p-3">Courses are taken as a trustee. Use View as to switch persona.</p>
          ) : completion ? (
            <p className="rounded-md border-l-4 border-ok bg-surface p-3" data-testid="course-complete">
              Completed. <Link href={`/certificates/${completion.certId}`}>View the certificate</Link>
            </p>
          ) : missing.length > 0 ? (
            <p className="rounded-md border-l-4 border-warn bg-surface p-3">
              Finish{" "}
              {missing.map((p) => (
                <Link key={p} href={`/catalog/${p}`}>
                  {courseById(p)?.title}
                </Link>
              ))}{" "}
              first.
            </p>
          ) : (
            <form action={startCourse.bind(null, course.id)}>
              <button type="submit" className="min-h-11 rounded-md bg-accent px-4 font-semibold text-accent-ink">
                {progress === undefined ? "Enroll and start" : "Resume where you left off"}
              </button>
            </form>
          )}
        </section>
      ) : (
        <p className="rounded-md border border-rule bg-surface-muted p-3">This course is a catalog card in the demo. Six courses are fully playable.</p>
      )}
    </div>
  );
}
