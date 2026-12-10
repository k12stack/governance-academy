import Link from "next/link";
import { STATUS_LABEL, type Status } from "@/lib/engine/evaluate";

const TONE: Record<Status, string> = {
  not_yet_applicable: "border-rule text-ink-muted",
  in_progress: "border-accent text-accent",
  due_soon: "border-warn text-warn",
  complete: "border-ok text-ok",
  exceeded: "border-ok text-ok",
  deficient: "border-bad text-bad",
};

const MARK: Record<Status, string> = {
  not_yet_applicable: "○",
  in_progress: "◐",
  due_soon: "!",
  complete: "✓",
  exceeded: "✓+",
  deficient: "✕",
};

/** A status label that links to the rule it was measured against. The words carry the meaning, not the color. */
export function StatusBadge({ status, code }: { status: Status; code: string }) {
  return (
    <Link
      href={`/rules#rule-${code}`}
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border-2 px-2 py-0.5 text-[0.85rem] font-semibold no-underline ${TONE[status]}`}
      aria-label={`${STATUS_LABEL[status]}. See the rule.`}
    >
      <span aria-hidden="true">{MARK[status]}</span>
      {STATUS_LABEL[status]}
    </Link>
  );
}

export const NOTICE_TEXT =
  "Educational summary. The district is the official recordkeeper. Confirm requirements against current TEA rule text.";

/** Brief rule R9: shown wherever requirement status appears. */
export function RecordNotice() {
  return (
    <p role="note" data-testid="record-notice" className="rounded-md border border-rule bg-surface-muted px-4 py-2 text-[0.9rem]">
      {NOTICE_TEXT} <Link href="/rules">How status is worked out</Link>
    </p>
  );
}
