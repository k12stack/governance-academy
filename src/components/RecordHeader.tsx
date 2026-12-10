import Link from "next/link";
import type { RecordView } from "@/lib/views";
import { fullName, OFFICE_LABEL } from "@/lib/views";
import { formatDay } from "@/lib/engine/dates";

const TABS = [
  { href: "/record", label: "Requirements" },
  { href: "/record/history", label: "Learning record" },
  { href: "/pathways", label: "Pathways" },
] as const;

export function RecordHeader({ view, current }: { view: RecordView; current: (typeof TABS)[number]["href"] }) {
  const q = view.isSelf ? "" : `?trustee=${view.trustee.id}`;
  return (
    <header className="space-y-3">
      <p className="text-[0.9rem] uppercase tracking-wide text-ink-muted">
        {view.isSelf ? "Your record" : `Record for ${view.district.name}`}
      </p>
      <h1 className="text-[2.1rem] font-semibold">{fullName(view.trustee)}</h1>
      <p className="text-ink-muted">
        {OFFICE_LABEL[view.trustee.office]}, {view.district.name}.
      </p>
      <nav aria-label="Record sections" className="no-print">
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {TABS.map((t) => (
            <li key={t.href}>
              <Link
                href={`${t.href}${q}`}
                aria-current={t.href === current ? "page" : undefined}
                className={`inline-flex min-h-11 items-center ${t.href === current ? "font-semibold text-ink" : ""}`}
              >
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export function startedOn(view: RecordView, today: number) {
  return formatDay(today + view.trustee.startOffsetDays);
}
