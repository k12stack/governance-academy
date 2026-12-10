import type { Metadata } from "next";
import Link from "next/link";
import { fullName, loadContext } from "@/lib/views";
import { NotAvailable } from "@/components/NotAvailable";
import { RULES } from "@/lib/seed/rules";
import { formatDay, isoFromDay } from "@/lib/engine/dates";
import { addCredit, clearCredit } from "./actions";

export const metadata: Metadata = { title: "Add outside credit" };

const input = "min-h-11 w-full rounded-md border border-rule bg-surface px-2 text-ink";
const label = "flex flex-col gap-1";

export default async function CreditPage(props: PageProps<"/board/credit">) {
  const sp = await props.searchParams;
  const ctx = await loadContext();
  if (!ctx.scope.canEnterCredit) {
    return (
      <NotAvailable
        title="Add outside credit"
        note="Only the district recordkeeper adds credit from outside providers. Switch to District recordkeeper to try it."
      />
    );
  }
  const district = ctx.scope.districts[0];
  const trustees = ctx.ds.trustees.filter((t) => t.districtId === district.id);
  const categories = [...new Map(RULES.map((r) => [r.creditCategory, r.title.replace(/ \((initial|annual|first year)\)$/, "")])).entries()];
  const selected = typeof sp.trustee === "string" ? sp.trustee : undefined;
  const today = isoFromDay(ctx.today);

  return (
    <div className="max-w-2xl space-y-6">
      <header className="space-y-2">
        <p className="text-[0.9rem] uppercase tracking-wide text-ink-muted">{district.name}</p>
        <h1 className="text-[2.1rem] font-semibold">Add outside credit</h1>
        <p>
          Record training a trustee took with a provider outside the Academy. The record shows who delivered it and that you
          entered it, and the trustee&apos;s status updates straight away.
        </p>
        <p className="text-[0.95rem] text-ink-muted">
          Demo only: added credit is kept in this browser for a day and isn&apos;t sent anywhere.
        </p>
      </header>

      {sp.error ? (
        <p role="alert" className="rounded-md border-l-4 border-bad bg-surface p-3">
          {sp.error === "date" ? "The date has to be today or earlier, within the last ten years." : "Some details were missing or not valid. Please check each field."}
        </p>
      ) : null}
      {sp.cleared ? (
        <p role="status" className="rounded-md border-l-4 border-ok bg-surface p-3">
          Added credit cleared.
        </p>
      ) : null}

      <form action={addCredit} className="space-y-4 rounded-lg border border-rule bg-surface p-4">
        <label className={label}>
          Trustee
          <select name="trusteeId" required defaultValue={selected} className={input}>
            {trustees.map((t) => (
              <option key={t.id} value={t.id}>
                {fullName(t)}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Counts toward
          <select name="creditCategory" required defaultValue="cybersecurity" className={input}>
            {categories.map(([value, title]) => (
              <option key={value} value={value}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Training title
          <input name="objectTitle" required maxLength={120} className={input} defaultValue="Cybersecurity awareness for board members" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>
            Hours
            <input name="hours" type="number" required min="0.25" max="40" step="0.25" defaultValue="1" className={input} />
          </label>
          <label className={label}>
            Completed on
            <input name="completedOn" type="date" required max={today} defaultValue={today} className={input} />
          </label>
        </div>
        <label className={label}>
          Provider
          <input name="providerName" required maxLength={120} className={input} defaultValue="Lone Star Cyber Training (fictional)" />
        </label>
        <label className={label}>
          Provider number (optional)
          <input name="providerNumber" maxLength={40} className={input} />
        </label>
        <button type="submit" className="min-h-11 rounded-md bg-accent px-4 font-semibold text-accent-ink">
          Add credit
        </button>
      </form>

      {ctx.added.length > 0 ? (
        <section aria-labelledby="added" className="space-y-2">
          <h2 id="added" className="text-[1.5rem] font-semibold">
            Added in this browser
          </h2>
          <ul className="space-y-2">
            {ctx.added.map((a) => {
              const t = ctx.ds.trustees.find((x) => x.id === a.trusteeId);
              return (
                <li key={a.id} className="rounded-md border border-rule bg-surface p-3">
                  {t ? <Link href={`/record?trustee=${t.id}`}>{fullName(t)}</Link> : a.trusteeId}: {a.objectTitle}, {a.hours}{" "}
                  {a.hours === 1 ? "hour" : "hours"}, {formatDay(ctx.today + a.completedOffsetDays)}, {a.providerName}
                </li>
              );
            })}
          </ul>
          <form action={clearCredit}>
            <button type="submit" className="min-h-11 rounded-md border border-rule bg-surface px-3">
              Clear added credit
            </button>
          </form>
        </section>
      ) : null}
    </div>
  );
}
