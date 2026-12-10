import type { Metadata } from "next";
import { RULES } from "@/lib/seed/rules";

export const metadata: Metadata = { title: "About this demo" };

const SOURCES = [
  ["Current Trustee Training Requirements (TASB)", "https://www.tasb.org/resources/current-trustee-training-requirements"],
  ["19 TAC Chapter 61, Subchapter A (TEA)", "https://tea.texas.gov/laws-and-rules/sboe-rules-tac/sboe-tac-currently-effect/ch061a.pdf"],
  ["Board Officer Institute (TASB)", "https://www.tasb.org/news-insights/board-officer-institute"],
  ["Texas Trustee Institute (TASB)", "https://tasb.org/solutions-services/tasb-solutions-services-listing/texas-trustee-institute"],
  ["Leadership TASB (TASB)", "https://tasb.org/solutions-services/tasb-solutions-services-listing/leadership-tasb"],
  ["Continuing Education Credit Reporting Service (TASB)", "https://www.tasb.org/solutions-services/tasb-solutions-services-listing/continuing-education-credit-reporting-service"],
];

export default function About() {
  const verified = RULES[0]?.verifiedOn;
  return (
    <article className="max-w-3xl space-y-8">
      <header className="space-y-2">
        <h1 className="text-[2.2rem] font-semibold">About this demo</h1>
        <p className="text-[1.1rem] text-ink-muted">
          A candidate demonstration by Thomas Lawing, built on K12stack.
        </p>
      </header>

      <section aria-labelledby="what" className="space-y-3">
        <h2 id="what" className="text-[1.5rem] font-semibold">What this is</h2>
        <p>
          A working concept of a trustee learning platform: one record of every training requirement, a learning
          platform that posts credit as courses are completed, and a single view of the division for its director.
        </p>
        <p>
          It is not a TASB product or service, and TASB has not commissioned or reviewed it. Every person,
          district, course and record shown is fictional.
        </p>
        <p className="rounded-md border-l-4 border-accent bg-accent-soft p-4">
          Proposed: if the author joins TASB, this would be built and owned by TASB.
        </p>
      </section>

      <section aria-labelledby="legal" className="space-y-3">
        <h2 id="legal" className="text-[1.5rem] font-semibold">Training requirements</h2>
        <p>
          Requirement status in this demo is an educational summary. The district is the official recordkeeper.
          Confirm requirements against current TEA rule text. Rules were last checked on {verified}.
        </p>
      </section>

      <section aria-labelledby="sources" className="space-y-3">
        <h2 id="sources" className="text-[1.5rem] font-semibold">Sources</h2>
        <ul className="list-disc space-y-1 pl-6">
          {SOURCES.map(([title, url]) => (
            <li key={url}>
              <a href={url} rel="noreferrer">
                {title}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
