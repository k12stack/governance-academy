import type { Metadata } from "next";
import Link from "next/link";
import { readDraft } from "@/lib/authoring/draft";
import { COMPETENCIES } from "@/lib/lms/catalog";
import { CATEGORY_TITLE } from "@/lib/views";
import { NotAvailable } from "@/components/NotAvailable";

export const metadata: Metadata = { title: "Course preview" };

/** The published version of the authored course, as a trustee would see its catalog page. */
export default async function PreviewPage() {
  const d = await readDraft();
  if (!d || d.publishedVersion === 0) {
    return <NotAvailable title="Nothing published yet" note="Publish a course from the authoring screen to preview it here." />;
  }
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <p className="text-[0.9rem] text-ink-muted">
        Published version {d.publishedVersion}, made in this browser. <Link href="/author">Back to authoring</Link>
      </p>
      <h1 className="text-[2rem] font-semibold">{d.title}</h1>
      <p>
        {d.hours} {d.hours === 1 ? "hour" : "hours"} toward {CATEGORY_TITLE.get(d.creditCategory)}. Online.
      </p>
      <section aria-labelledby="obj" className="space-y-2">
        <h2 id="obj" className="text-[1.3rem] font-semibold">
          What you&apos;ll be able to do
        </h2>
        <ul className="list-disc pl-6">
          {d.objectives.map((o, i) => (
            <li key={i}>
              {o.text} <span className="text-ink-muted">({COMPETENCIES[o.competency]})</span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="les" className="space-y-2">
        <h2 id="les" className="text-[1.3rem] font-semibold">
          Lessons
        </h2>
        <ol className="list-decimal space-y-2 pl-6">
          {d.lessons.map((l, i) => (
            <li key={i}>
              <span className="font-semibold">{l.title}</span> ({l.kind === "video" ? "video with captions" : "reading"})
              <p>{l.body}</p>
            </li>
          ))}
          <li>
            <span className="font-semibold">Knowledge check</span> ({d.questions.length} questions)
          </li>
        </ol>
      </section>
    </div>
  );
}
