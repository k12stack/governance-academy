import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "What TASB would own" };

const POINTS: Array<{ title: string; body: string; proof: Array<{ href: string; label: string }>; possibility?: boolean }> = [
  {
    title: "The trustee experience",
    body: "BDS decides the design, the accessibility standard, the roadmap and the pace of change for every screen a trustee uses.",
    proof: [
      { href: "/record", label: "Trustee record" },
      { href: "/catalog/c-ai", label: "A course and its lesson player" },
    ],
  },
  {
    title: "The data",
    body: "Every learning record, certificate, evaluation and rule lives in a TASB database and exports in open formats, xAPI and CSV.",
    proof: [{ href: "/record/history", label: "Learning record with its export buttons" }],
  },
  {
    title: "The rules",
    body: "When the Legislature or the State Board of Education changes a requirement, BDS edits one rule row and every trustee's status updates.",
    proof: [{ href: "/rules#edit", label: "Change a rule" }],
  },
  {
    title: "The content",
    body: "Courses are authored, approved and versioned in-house on open standards, so content is never locked to one platform.",
    proof: [{ href: "/author", label: "Authoring and its version trail" }],
  },
  {
    title: "The insight",
    body: "Member needs, program results and targets are answered from TASB's own data, without waiting on an export.",
    proof: [{ href: "/director", label: "Director's view" }],
  },
  {
    title: "The platform as a member service",
    body: "The same foundation could serve other TASB divisions and, later, districts. This is a possibility, not something the demo shows.",
    proof: [{ href: "/connects", label: "How it connects" }],
    possibility: true,
  },
];

const REQUIRES = [
  "A named product owner in Board Development Services who sets priorities and signs off on releases.",
  "A maintainer, so fixes and rule changes happen on BDS's schedule.",
  "A security review before any real trustee record is stored.",
  "An independent accessibility audit against WCAG 2.2 AA.",
  "Backups, with a tested restore.",
  "A succession plan and written runbooks, so the platform never depends on one person.",
];

export default function OwnershipPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-[2.1rem] font-semibold">What TASB would own</h1>
        <p className="max-w-3xl">
          Proposed: if the author joins TASB, this would be built and owned by TASB. The case is ownership. Each point links to
          the working screen in this demo that shows it.
        </p>
      </header>

      <ol className="space-y-4" data-testid="ownership-points">
        {POINTS.map((p, i) => (
          <li key={p.title} className="rounded-lg border border-rule bg-surface p-4">
            <h2 className="font-sans text-[1.2rem] font-semibold">
              {i + 1}. {p.title}
            </h2>
            <p className="mt-1">{p.body}</p>
            <p className="mt-2">
              {p.possibility ? "Related screen: " : "See it: "}
              {p.proof.map((x, j) => (
                <span key={x.href}>
                  {j > 0 ? " and " : null}
                  <Link className="inline-flex min-h-11 items-center" href={x.href}>
                    {x.label}
                  </Link>
                </span>
              ))}
            </p>
          </li>
        ))}
      </ol>

      <section aria-labelledby="requires" className="space-y-3">
        <h2 id="requires" className="text-[1.5rem] font-semibold">
          What ownership requires
        </h2>
        <ul className="list-disc space-y-1 pl-6">
          {REQUIRES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="max-w-3xl text-[0.95rem] text-ink-muted">
          Before production work, TASB would also decide where the platform is hosted, how it connects to the TASB login, and how
          existing courses and credit history move. Those choices are set out as questions, not assumed.
        </p>
      </section>
    </div>
  );
}
