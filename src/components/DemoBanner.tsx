export const BANNER_TEXT =
  "Candidate demonstration by Thomas Lawing, built on K12stack. Not a TASB product or service. All people, districts, courses and records shown are fictional.";

/** Persistent, non-dismissible separation notice (brief rule R1). */
export function DemoBanner() {
  return (
    <div
      role="note"
      aria-label="Demonstration notice"
      data-testid="demo-banner"
      className="bg-[var(--banner-bg)] text-[var(--banner-ink)] px-4 py-2 text-[0.85rem] leading-snug text-center"
    >
      {BANNER_TEXT}
    </div>
  );
}
