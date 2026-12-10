import type { Metadata } from "next";
import Link from "next/link";
import { loadContext, fullName } from "@/lib/views";
import { COHORT, checkInOpen, seededAttendance } from "@/lib/lms/cohort";
import { courseById } from "@/lib/lms/catalog";
import { formatDay } from "@/lib/engine/dates";
import { checkIn } from "@/app/learn/actions";

export const metadata: Metadata = { title: "Board Officer Institute cohort" };

const CHECKIN_MESSAGE: Record<string, { text: string; ok: boolean }> = {
  ok: { text: "You're checked in. The session's credit is on your record.", ok: true },
  wrong: { text: "That code doesn't match. Check it with the facilitator and try again.", ok: false },
  closed: { text: "Check-in for that session isn't open, or you aren't on this cohort's roster.", ok: false },
};

export default async function BoiPage(props: PageProps<"/programs/boi">) {
  const sp = await props.searchParams;
  const ctx = await loadContext();
  const me = ctx.scope.selfTrusteeId;
  const onRoster = me !== null && (COHORT.roster as readonly string[]).includes(me);
  const isStaff = ctx.persona.id === "consultant" || ctx.persona.id === "director";
  const facilitator = ctx.ds.staff.find((s) => s.id === COHORT.facilitatorStaffId);
  const roster = COHORT.roster.map((id) => ctx.ds.trustees.find((t) => t.id === id)).filter((t) => t !== undefined);
  const attendedBy = (sessionId: string) => {
    const ids = new Set(seededAttendance(sessionId));
    for (const a of ctx.lms.attendance) if (a.sessionId === sessionId) ids.add(a.trusteeId);
    return ids;
  };
  const message = typeof sp.checkin === "string" ? CHECKIN_MESSAGE[sp.checkin] : undefined;

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-[0.9rem] text-ink-muted">Blended program</p>
        <h1 className="text-[2rem] font-semibold">{COHORT.name}</h1>
        <p className="max-w-3xl">
          Online modules, live sessions and coaching circles for board officers from several boards. Attendance at a live
          session posts credit to the trustee&apos;s record the same day, with no sign-in sheet to type up.
          {facilitator ? ` Facilitator: ${facilitator.firstName} ${facilitator.lastName}, ${facilitator.title}.` : null}
        </p>
      </header>

      {message ? (
        <p role={message.ok ? "status" : "alert"} className={`rounded-md border-l-4 bg-surface p-3 ${message.ok ? "border-ok" : "border-bad"}`}>
          {message.text}
        </p>
      ) : null}

      <section aria-labelledby="modules" className="space-y-2">
        <h2 id="modules" className="text-[1.5rem] font-semibold">
          Online modules
        </h2>
        <ul className="list-disc space-y-1 pl-6">
          {COHORT.modules.map((id) => {
            const c = courseById(id);
            return c ? (
              <li key={id}>
                <Link href={`/catalog/${id}`}>{c.title}</Link> ({c.hours} {c.hours === 1 ? "hour" : "hours"})
              </li>
            ) : null;
          })}
        </ul>
      </section>

      <section aria-labelledby="sessions" className="space-y-3">
        <h2 id="sessions" className="text-[1.5rem] font-semibold">
          Sessions
        </h2>
        <ul className="space-y-3">
          {COHORT.sessions.map((s) => {
            const attended = attendedBy(s.id);
            const mine = me !== null && attended.has(me);
            return (
              <li key={s.id} className="rounded-lg border border-rule bg-surface p-4" data-testid={`session-${s.id}`}>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="text-[0.95rem]">
                  {formatDay(ctx.today + s.offset)}
                  {s.offset === 0 ? " (today)" : null}, {s.hours} {s.hours === 1 ? "hour" : "hours"},{" "}
                  {s.kind === "live" ? "live online" : "coaching circle"}
                </p>
                {onRoster && mine ? <p className="mt-2 font-semibold">You attended. The credit is on your record.</p> : null}
                {onRoster && !mine && checkInOpen(s) ? (
                  <form action={checkIn.bind(null, s.id)} className="mt-3 flex flex-wrap items-end gap-3">
                    <label className="flex flex-col gap-1">
                      Check-in code from the facilitator
                      <input
                        name="code"
                        required
                        autoComplete="off"
                        className="min-h-11 rounded-md border border-rule bg-bg px-3 font-mono uppercase"
                      />
                    </label>
                    <button type="submit" className="min-h-11 rounded-md bg-accent px-4 font-semibold text-accent-ink">
                      Check in
                    </button>
                  </form>
                ) : null}
                {isStaff ? (
                  <p className="mt-2 text-[0.95rem]">
                    {s.offset > 0 ? "Not held yet." : `${attended.size} of ${roster.length} attended.`}
                    {checkInOpen(s) ? (
                      <>
                        {" "}
                        Today&apos;s check-in code: <span className="font-mono font-semibold">{s.code}</span>
                      </>
                    ) : null}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
        {!onRoster && !isStaff ? (
          <p className="text-[0.95rem] text-ink-muted">
            Check-in is for trustees on this cohort&apos;s roster. Switch to the board president to try it, or to the BDS
            consultant to see attendance.
          </p>
        ) : null}
      </section>

      {isStaff ? (
        <section aria-labelledby="roster" className="space-y-2">
          <h2 id="roster" className="text-[1.5rem] font-semibold">
            Roster
          </h2>
          <ul className="list-disc space-y-1 pl-6">
            {roster.map((t) => {
              const district = ctx.ds.districts.find((d) => d.id === t.districtId);
              return (
                <li key={t.id}>
                  {fullName(t)}, {district?.name}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
