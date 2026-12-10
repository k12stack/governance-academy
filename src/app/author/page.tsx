import type { Metadata } from "next";
import Link from "next/link";
import { loadContext, CATEGORY_TITLE } from "@/lib/views";
import { NotAvailable } from "@/components/NotAvailable";
import { COMPETENCIES, type Competency } from "@/lib/lms/catalog";
import { missingForSubmit, readDraft, TEMPLATES, TRAIL_LABEL, type CourseDraft } from "@/lib/authoring/draft";
import { formatDay } from "@/lib/engine/dates";
import { inSentence } from "@/lib/personas";
import { RULES } from "@/lib/seed/rules";
import {
  addLesson,
  addObjective,
  addQuestion,
  approveDraft,
  createDraft,
  discardDraft,
  publishDraft,
  removeItem,
  returnDraft,
  startNewVersion,
  submitDraft,
} from "./actions";

export const metadata: Metadata = { title: "Course authoring" };

const input = "min-h-11 w-full rounded-md border border-rule bg-bg px-3";
const primary = "min-h-11 rounded-md bg-accent px-4 font-semibold text-accent-ink";
const secondary = "min-h-11 rounded-md border border-rule px-4";

const STATUS_TEXT: Record<CourseDraft["status"], string> = {
  draft: "Draft",
  submitted: "Waiting for the director's approval",
  approved: "Approved, ready to publish",
  published: "Published",
};

const ERRORS: Record<string, string> = {
  title: "Give the course a title of at least three characters.",
  objective: "Write the objective and pick a competency. Up to four objectives.",
  lesson: "Give the lesson a title and some text. Up to three lessons in the demo.",
  question: "Write the question, three answers, and mark the right one. Up to three questions in the demo.",
  incomplete: "The draft isn't ready to submit yet.",
};

const DONE: Record<string, string> = {
  submitted: "Submitted. The BDS director can approve it or send it back.",
  approved: "Approved. Publish it when it should reach trustees.",
  returned: "Sent back to the designer for changes.",
  published: "Published. It's in the catalog as a new version.",
};

export default async function AuthorPage(props: PageProps<"/author">) {
  const sp = await props.searchParams;
  const ctx = await loadContext();
  const isDesigner = ctx.persona.id === "designer";
  const isDirector = ctx.persona.id === "director";
  if (!isDesigner && !isDirector) {
    return (
      <NotAvailable
        title="Course authoring"
        note="Authoring is for the instructional designer, with approval by the BDS director. Switch to one of them to try it."
      />
    );
  }
  const d = await readDraft();
  const error = typeof sp.error === "string" ? ERRORS[sp.error] : undefined;
  const done = typeof sp.done === "string" ? DONE[sp.done] : undefined;
  const categories = [...new Map(RULES.map((r) => [r.creditCategory, r.title.replace(/ \((initial|annual|first year)\)$/, "")])).entries()];
  const competencyKeys = Object.keys(COMPETENCIES) as Competency[];

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-[2.1rem] font-semibold">Course authoring</h1>
        <p className="max-w-3xl">
          BDS builds, approves and versions its own courses. The instructional designer drafts and submits; the BDS director
          approves and publishes. Each objective maps to a competency in the demo framework, and every
          version keeps its approval trail. The draft stays in this browser.
        </p>
      </header>

      {error ? (
        <p role="alert" className="rounded-md border-l-4 border-bad bg-surface p-3">
          {error}
        </p>
      ) : null}
      {done ? (
        <p role="status" className="rounded-md border-l-4 border-ok bg-surface p-3" data-testid="author-done">
          {done}
        </p>
      ) : null}

      {!d ? (
        isDesigner ? (
          <section aria-labelledby="new" className="space-y-3 rounded-lg border border-rule bg-surface p-4">
            <h2 id="new" className="text-[1.5rem] font-semibold">
              Start a course from a template
            </h2>
            <form action={createDraft} className="grid max-w-xl gap-4">
              <label className="flex flex-col gap-1">
                Course title
                <input name="title" required minLength={3} maxLength={80} className={input} />
              </label>
              <label className="flex flex-col gap-1">
                Template
                <select name="template" className={input} defaultValue="update">
                  {Object.entries(TEMPLATES).map(([id, t]) => (
                    <option key={id} value={id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                Counts toward
                <select name="creditCategory" className={input} defaultValue="cybersecurity">
                  {categories.map(([c, title]) => (
                    <option key={c} value={c}>
                      {title}
                    </option>
                  ))}
                </select>
              </label>
              <div>
                <button type="submit" className={primary}>
                  Create the draft
                </button>
              </div>
            </form>
          </section>
        ) : (
          <p>No course is waiting for approval. Switch to the instructional designer to start one.</p>
        )
      ) : (
        <>
          <section aria-labelledby="draft" className="space-y-2 rounded-lg border border-rule bg-surface p-4" data-testid="draft-summary">
            <h2 id="draft" className="text-[1.5rem] font-semibold">
              {d.title}
            </h2>
            <p>
              Version {d.version} · {STATUS_TEXT[d.status]} · {d.hours} {d.hours === 1 ? "hour" : "hours"} toward{" "}
              {CATEGORY_TITLE.get(d.creditCategory)} · {TEMPLATES[d.template].label}
            </p>
            {d.publishedVersion > 0 ? (
              <p>
                Version {d.publishedVersion} is live. <Link href="/author/preview">Preview the published course</Link>
              </p>
            ) : null}
          </section>

          {d.status === "draft" && isDesigner ? (
            <div id="build" className="space-y-8">
              <section id="objectives" aria-labelledby="obj-h" className="space-y-3">
                <h2 id="obj-h" className="text-[1.3rem] font-semibold">
                  Objectives and competencies
                </h2>
                <ItemList
                  items={d.objectives.map((o) => `${o.text} (${COMPETENCIES[o.competency]})`)}
                  list="objectives"
                  empty="No objectives yet."
                />
                <form action={addObjective} className="grid max-w-xl gap-3">
                  <label className="flex flex-col gap-1">
                    Objective
                    <input name="text" required minLength={3} maxLength={140} className={input} />
                  </label>
                  <label className="flex flex-col gap-1">
                    Competency
                    <select name="competency" className={input} defaultValue="ethics">
                      {competencyKeys.map((k) => (
                        <option key={k} value={k}>
                          {COMPETENCIES[k]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div>
                    <button type="submit" className={secondary}>
                      Add objective
                    </button>
                  </div>
                </form>
              </section>

              <section id="lessons" aria-labelledby="les-h" className="space-y-3">
                <h2 id="les-h" className="text-[1.3rem] font-semibold">
                  Lessons
                </h2>
                <ItemList items={d.lessons.map((l) => `${l.kind === "video" ? "Video" : "Reading"}: ${l.title}`)} list="lessons" empty="No lessons yet." />
                <form action={addLesson} className="grid max-w-xl gap-3">
                  <label className="flex flex-col gap-1">
                    Lesson type
                    <select name="kind" className={input} defaultValue="document">
                      <option value="document">Reading</option>
                      <option value="video">Video (captions and transcript required)</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    Lesson title
                    <input name="title" required minLength={3} maxLength={80} className={input} />
                  </label>
                  <label className="flex flex-col gap-1">
                    Text, or the transcript for a video
                    <textarea name="body" required minLength={3} maxLength={400} rows={3} className={`${input} py-2`} />
                  </label>
                  <div>
                    <button type="submit" className={secondary}>
                      Add lesson
                    </button>
                  </div>
                </form>
              </section>

              <section id="check" aria-labelledby="chk-h" className="space-y-3">
                <h2 id="chk-h" className="text-[1.3rem] font-semibold">
                  Knowledge check
                </h2>
                <ItemList
                  items={d.questions.map((q) => `${q.prompt} Answer: ${q.choices[q.answer]}`)}
                  list="questions"
                  empty="No questions yet."
                />
                <form action={addQuestion} className="grid max-w-xl gap-3">
                  <label className="flex flex-col gap-1">
                    Question
                    <input name="prompt" required minLength={3} maxLength={140} className={input} />
                  </label>
                  {[0, 1, 2].map((i) => (
                    <label key={i} className="flex flex-col gap-1">
                      Answer {i + 1}
                      <input name={`choice${i}`} required maxLength={60} className={input} />
                    </label>
                  ))}
                  <label className="flex flex-col gap-1">
                    Right answer
                    <select name="answer" className={input} defaultValue="0">
                      <option value="0">Answer 1</option>
                      <option value="1">Answer 2</option>
                      <option value="2">Answer 3</option>
                    </select>
                  </label>
                  <div>
                    <button type="submit" className={secondary}>
                      Add question
                    </button>
                  </div>
                </form>
              </section>

              <section id="submit" aria-labelledby="sub-h" className="space-y-3">
                <h2 id="sub-h" className="text-[1.3rem] font-semibold">
                  Submit for approval
                </h2>
                {missingForSubmit(d).length > 0 ? (
                  <p>Still needed: {missingForSubmit(d).join("; ")}.</p>
                ) : (
                  <p>Ready. The BDS director approves before anything reaches trustees.</p>
                )}
                <div className="flex flex-wrap gap-3">
                  <form action={submitDraft}>
                    <button type="submit" className={primary} disabled={missingForSubmit(d).length > 0}>
                      Submit for approval
                    </button>
                  </form>
                  <form action={discardDraft}>
                    <button type="submit" className={secondary}>
                      Discard the draft
                    </button>
                  </form>
                </div>
              </section>
            </div>
          ) : null}

          {d.status === "draft" && isDirector ? <p>The designer is still working on this version.</p> : null}

          {d.status === "submitted" ? (
            isDirector ? (
              <section aria-labelledby="review" className="space-y-3">
                <h2 id="review" className="text-[1.3rem] font-semibold">
                  Review
                </h2>
                <DraftOutline d={d} />
                <div className="flex flex-wrap gap-3">
                  <form action={approveDraft}>
                    <button type="submit" className={primary}>
                      Approve version {d.version}
                    </button>
                  </form>
                  <form action={returnDraft}>
                    <button type="submit" className={secondary}>
                      Send back for changes
                    </button>
                  </form>
                </div>
              </section>
            ) : (
              <p>Waiting for the BDS director. Switch to the director to approve it.</p>
            )
          ) : null}

          {d.status === "approved" ? (
            isDirector ? (
              <form action={publishDraft}>
                <button type="submit" className={primary}>
                  Publish version {d.version}
                </button>
              </form>
            ) : (
              <p>Approved. The BDS director publishes it.</p>
            )
          ) : null}

          {d.status === "published" && isDesigner ? (
            <div className="flex flex-wrap gap-3">
              <form action={startNewVersion}>
                <button type="submit" className={secondary}>
                  Start version {d.version + 1}
                </button>
              </form>
              <form action={discardDraft}>
                <button type="submit" className={secondary}>
                  Remove the demo course
                </button>
              </form>
            </div>
          ) : null}

          <section id="trail" aria-labelledby="trail-h" className="scroll-mt-4 space-y-2">
            <h2 id="trail-h" className="text-[1.3rem] font-semibold">
              Version and approval trail
            </h2>
            <ol className="list-decimal space-y-1 pl-6" data-testid="trail">
              {d.trail.map((s, i) => (
                <li key={i}>
                  Version {s.version}: {TRAIL_LABEL[s.action]} by the {inSentence(s.by)}, {formatDay(ctx.today + s.offset)}
                </li>
              ))}
            </ol>
          </section>
        </>
      )}

      <section aria-labelledby="standards" className="space-y-2">
        <h2 id="standards" className="text-[1.3rem] font-semibold">
          Open standards
        </h2>
        <p className="max-w-3xl">
          Courses are stored as structured data and completions as xAPI-style statements, so content and records can move to
          another system. Importing existing SCORM or xAPI packages is designed on paper in the migration plan, not built here.
        </p>
      </section>
    </div>
  );
}

function ItemList({ items, list, empty }: { items: string[]; list: "objectives" | "lessons" | "questions"; empty: string }) {
  if (items.length === 0) return <p className="text-ink-muted">{empty}</p>;
  return (
    <ul className="space-y-2">
      {items.map((text, i) => (
        <li key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-rule bg-surface p-3">
          <span>{text}</span>
          <form action={removeItem.bind(null, list, i)}>
            <button type="submit" className="min-h-11 rounded-md border border-rule px-3 text-[0.9rem]">
              Remove<span className="sr-only"> {text}</span>
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}

function DraftOutline({ d }: { d: CourseDraft }) {
  return (
    <div className="space-y-2 rounded-lg border border-rule bg-surface p-4">
      <p className="font-semibold">Objectives</p>
      <ul className="list-disc pl-6">
        {d.objectives.map((o, i) => (
          <li key={i}>
            {o.text} ({COMPETENCIES[o.competency]})
          </li>
        ))}
      </ul>
      <p className="font-semibold">Lessons</p>
      <ul className="list-disc pl-6">
        {d.lessons.map((l, i) => (
          <li key={i}>
            {l.kind === "video" ? "Video" : "Reading"}: {l.title}
          </li>
        ))}
      </ul>
      <p className="font-semibold">Knowledge check: {d.questions.length} questions</p>
    </div>
  );
}
