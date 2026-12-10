import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { loadContext } from "@/lib/views";
import { courseById, isPlayable } from "@/lib/lms/catalog";
import { progressKey } from "@/lib/lms/state";
import { finishLesson, submitCheck } from "@/app/learn/actions";

export async function generateMetadata(props: PageProps<"/learn/[courseId]/[lesson]">): Promise<Metadata> {
  const { courseId } = await props.params;
  return { title: courseById(courseId)?.title ?? "Lesson" };
}

const button = "min-h-11 rounded-md bg-accent px-4 font-semibold text-accent-ink";

export default async function LessonPage(props: PageProps<"/learn/[courseId]/[lesson]">) {
  const { courseId, lesson: lessonParam } = await props.params;
  const sp = await props.searchParams;
  const course = courseById(courseId);
  if (!course || !isPlayable(course)) notFound();
  const n = Number(lessonParam);
  if (!Number.isInteger(n) || n < 1 || n > course.lessons.length) notFound();

  const ctx = await loadContext();
  const me = ctx.scope.selfTrusteeId;
  if (!me) redirect("/catalog?trustee-only=1");
  const done = ctx.lms.progress[progressKey(me, course.id)];
  if (done === undefined) redirect(`/catalog/${course.id}`);
  if (n > done + 1) redirect(`/learn/${course.id}/${done + 1}`);

  const lesson = course.lessons[n - 1];
  const failedScore = typeof sp.score === "string" ? Number(sp.score) : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <nav aria-label="Course progress" className="space-y-2">
        <p className="text-[0.9rem] text-ink-muted">
          <Link href={`/catalog/${course.id}`}>{course.title}</Link> · Lesson {n} of {course.lessons.length}
        </p>
        <progress
          className="h-2 w-full"
          max={course.lessons.length}
          value={Math.max(done, n - 1)}
          aria-label={`${Math.max(done, n - 1)} of ${course.lessons.length} lessons finished`}
        />
      </nav>
      <h1 className="text-[2rem] font-semibold">{lesson.title}</h1>

      {lesson.kind === "video" ? (
        <div className="space-y-3">
          <video controls preload="metadata" className="w-full rounded-lg border border-rule" aria-describedby="transcript-heading">
            <source src="/media/lesson-placeholder.mp4" type="video/mp4" />
            <track kind="captions" src={`/captions/${course.id}`} srcLang="en" label="English" default />
          </video>
          <p className="text-[0.9rem] text-ink-muted">Placeholder clip with captions. The full lesson would be recorded by BDS.</p>
          <section aria-labelledby="transcript-heading" className="rounded-lg border border-rule bg-surface p-4">
            <h2 id="transcript-heading" className="text-[1.2rem] font-semibold">
              Transcript
            </h2>
            {lesson.transcript.map((line) => (
              <p key={line} className="mt-2">
                {line}
              </p>
            ))}
          </section>
        </div>
      ) : null}

      {lesson.kind === "document" ? (
        <article className="space-y-3 text-[1.05rem]">
          {lesson.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </article>
      ) : null}

      {lesson.kind === "video" || lesson.kind === "document" ? (
        <form action={finishLesson.bind(null, course.id, n)}>
          <button type="submit" className={button}>
            {n < course.lessons.length ? "Next lesson" : "Finish"}
          </button>
        </form>
      ) : null}

      {lesson.kind === "check" ? (
        <form action={submitCheck.bind(null, course.id, n)} className="space-y-5">
          <p>
            Answer {lesson.questions.length} questions. You need {lesson.passMark} right to pass, and you can try again.
          </p>
          {failedScore !== null ? (
            <p role="alert" className="rounded-md border-l-4 border-bad bg-surface p-3">
              You got {failedScore} of {lesson.questions.length}. You need {lesson.passMark} to pass. Review the lessons and try again.
            </p>
          ) : null}
          {lesson.questions.map((q, i) => (
            <fieldset key={q.prompt} className="space-y-2 rounded-lg border border-rule bg-surface p-4">
              <legend className="px-1 font-semibold">
                {i + 1}. {q.prompt}
              </legend>
              {q.choices.map((choice, j) => (
                <label key={choice} className="flex min-h-11 items-center gap-3">
                  <input type="radio" name={`q${i}`} value={j} required className="size-6" />
                  {choice}
                </label>
              ))}
            </fieldset>
          ))}
          <button type="submit" className={button}>
            Submit answers
          </button>
        </form>
      ) : null}
    </div>
  );
}
