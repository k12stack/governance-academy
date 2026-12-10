import Link from "next/link";
import { currentPersona } from "@/lib/persona-server";
import { getPersonaContext } from "@/lib/data";

const OFFICE_LABEL: Record<string, string> = {
  president: "Board president",
  vice_president: "Vice president",
  secretary: "Secretary",
  member: "Trustee",
};

const JOURNEY = [
  { stage: "Discover", text: "Your role on your board", program: "Texas Trustee Institute" },
  { stage: "Enhance", text: "Your leadership on your board", program: "Board Officer Institute" },
  { stage: "Expand", text: "Your leadership beyond your board", program: "Leadership TASB" },
];

export default async function Home() {
  const persona = await currentPersona();
  const ctx = await getPersonaContext(persona);

  let heading: string;
  let detail: string;
  if (ctx.kind === "trustee") {
    const days = Math.abs(ctx.trustee.startOffsetDays);
    heading = `Welcome, ${ctx.trustee.firstName} ${ctx.trustee.lastName}`;
    detail = `${OFFICE_LABEL[ctx.trustee.office]}, ${ctx.district.name}. In office ${days} days.`;
  } else if (ctx.kind === "district") {
    heading = `${ctx.district.name} board record`;
    detail = `You keep the official training record for ${ctx.trusteeCount} trustees.`;
  } else {
    heading = `Welcome, ${ctx.staff.firstName} ${ctx.staff.lastName}`;
    detail = `${ctx.staff.title}, Board Development Services (fictional). ${ctx.districtCount} districts and ${ctx.trusteeCount} trustees in the demo.`;
  }

  return (
    <div className="space-y-10">
      <section aria-labelledby="welcome" className="space-y-2">
        <p className="text-[0.9rem] uppercase tracking-wide text-ink-muted">Viewing as {persona.label}</p>
        <h1 id="welcome" className="text-[2.2rem] font-semibold">
          {heading}
        </h1>
        <p className="max-w-2xl text-[1.1rem] text-ink-muted">{detail}</p>
      </section>

      <section aria-labelledby="journey" className="space-y-4">
        <h2 id="journey" className="text-[1.5rem] font-semibold">
          The trustee journey
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {JOURNEY.map((j, i) => (
            <li key={j.stage} className="rounded-lg border border-rule bg-surface p-5">
              <p className="text-[0.85rem] text-ink-muted">Stage {i + 1}</p>
              <p className="font-serif text-[1.25rem] font-semibold">{j.stage}</p>
              <p>{j.text}</p>
              <p className="mt-2 text-[0.9rem] text-ink-muted">{j.program}</p>
            </li>
          ))}
        </ol>
        <p className="text-[0.85rem] text-ink-muted">
          Three-stage journey as described publicly by Board Development Services.{" "}
          <Link href="/about#sources">Sources</Link>
        </p>
      </section>

      <section aria-labelledby="build" className="space-y-3 rounded-lg border border-rule bg-surface-muted p-5">
        <h2 id="build" className="text-[1.25rem] font-semibold">
          In this build
        </h2>
        <p className="max-w-3xl">
          Every screen in the brief is built on synthetic data: the trustee record and pathways, the board view and outside
          credit, a learning platform whose finished courses post credit to the record, a Board Officer Institute cohort with
          check-in, course authoring with approval, a live rule change, the director&apos;s view, how it connects, and what TASB
          would own. The assistant is designed but switched off.
        </p>
        <ul className="flex flex-wrap gap-x-4">
          <li>
            <Link className="inline-flex min-h-11 items-center" href="/record">
              Record
            </Link>
          </li>
          <li>
            <Link className="inline-flex min-h-11 items-center" href="/board">
              Board
            </Link>
          </li>
          <li>
            <Link className="inline-flex min-h-11 items-center" href="/catalog">
              Catalog
            </Link>
          </li>
          <li>
            <Link className="inline-flex min-h-11 items-center" href="/director">
              Director
            </Link>
          </li>
          <li>
            <Link className="inline-flex min-h-11 items-center" href="/ownership">
              What TASB would own
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
