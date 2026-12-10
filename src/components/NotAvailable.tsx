import Link from "next/link";

/** Shown when the chosen persona has no access to a page. */
export function NotAvailable({ title, note }: { title: string; note: string }) {
  return (
    <div className="max-w-2xl space-y-3">
      <h1 className="text-[2rem] font-semibold">{title}</h1>
      <p>{note}</p>
      <p>
        Use <strong>View as</strong> at the top of the page to switch persona, or go <Link href="/">home</Link>.
      </p>
    </div>
  );
}
