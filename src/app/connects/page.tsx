import type { Metadata } from "next";

export const metadata: Metadata = { title: "How it connects" };

type Row = { system: string; today: string; method: string; inDemo: string; real: "Working here" | "Simulated" | "Design only" };

// Facts about today's credit paths come from TASB's public pages (SOURCES.md, F4). Nothing here describes
// the software TASB runs today or what it costs (F9 is unverified).
const ROWS: Row[] = [
  {
    system: "Online Learning Center courses",
    today: "Courses taken under a TASB login post to the trustee's credit report.",
    method: "Courses move in by SCORM or xAPI package import, re-authoring, or a link-out, decided course by course.",
    inDemo: "Six playable courses run in the in-house player and write to the learning record.",
    real: "Working here",
  },
  {
    system: "Trustee self-reporting of TASB events (myCEC)",
    today: "Trustees self-report TASB events.",
    method: "Event attendance posts by check-in, with an xAPI statement per session; CSV import for history.",
    inDemo: "BOI session check-in with a facilitator's code posts credit the same day.",
    real: "Working here",
  },
  {
    system: "District reporting (CECRS)",
    today: "District staff run reports and enter non-TASB training. The district is the official recordkeeper.",
    method: "The recordkeeper enters outside credit with provider details; reports export to CSV and print.",
    inDemo: "Board grid, outside credit form and the annual announcement, kept in this browser.",
    real: "Simulated",
  },
  {
    system: "TASB identity",
    today: "Members sign in with a TASB login.",
    method: "Single sign-on by OIDC or SAML, so trustees keep one login.",
    inDemo: "No sign-in. The View as switcher stands in for roles.",
    real: "Design only",
  },
  {
    system: "TEA Learn and other providers",
    today: "Some required courses are delivered outside TASB, for example on TEA Learn.",
    method: "Certificate upload or a provider feed (xAPI or CSV), checked by the recordkeeper.",
    inDemo: "Outside credit entered by the recordkeeper, with provider name and number.",
    real: "Simulated",
  },
  {
    system: "Education service centers",
    today: "ESCs deliver the Texas Education Code orientation.",
    method: "Roster file or xAPI statements from the ESC's own system.",
    inDemo: "Seeded ESC records in the synthetic history.",
    real: "Simulated",
  },
  {
    system: "Earlier credit history",
    today: "Each trustee has a credit history from past years.",
    method: "One-time import, kept read-only and labelled as imported.",
    inDemo: "Seeded records labelled as an earlier record.",
    real: "Simulated",
  },
  {
    system: "Learning tools from other vendors",
    today: "Not described here.",
    method: "LTI 1.3 launch for a tool TASB chooses to keep.",
    inDemo: "Not shown.",
    real: "Design only",
  },
];

export default function ConnectsPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-[2.1rem] font-semibold">How it connects</h1>
        <p className="max-w-3xl">
          The platform keeps one learning record and connects to the systems trustees and districts already use. This page says
          plainly what works in the demo, what is simulated with synthetic data, and what exists only as a design.
        </p>
      </header>
      <ul className="space-y-3" data-testid="connections">
        {ROWS.map((r) => (
          <li key={r.system} className="rounded-lg border border-rule bg-surface p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-sans text-[1.15rem] font-semibold">{r.system}</h2>
              <span className="rounded-sm border border-rule px-2 text-[0.9rem]">{r.real}</span>
            </div>
            <dl className="mt-2 grid gap-x-4 gap-y-1 text-[0.95rem] sm:grid-cols-[9rem_1fr]">
              <dt className="text-ink-muted">Today</dt>
              <dd>{r.today}</dd>
              <dt className="text-ink-muted">Integration</dt>
              <dd>{r.method}</dd>
              <dt className="text-ink-muted">In this demo</dt>
              <dd>{r.inDemo}</dd>
            </dl>
          </li>
        ))}
      </ul>
      <p className="text-[0.95rem] text-ink-muted">
        Every integration needs TASB&apos;s decision and, for identity and data feeds, TASB&apos;s technical team. See the questions
        for TASB in the project documents.
      </p>
    </div>
  );
}
