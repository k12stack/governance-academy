import { setPersona } from "@/app/actions";
import { PERSONAS, type Persona } from "@/lib/personas";

/** "View as" switcher. Works without JavaScript: pick a persona and press View. */
export function PersonaSwitcher({ current }: { current: Persona }) {
  return (
    <form action={setPersona} className="flex items-center gap-2">
      <label htmlFor="persona" className="text-[0.9rem] text-ink-muted whitespace-nowrap">
        View as
      </label>
      <select
        id="persona"
        name="persona"
        defaultValue={current.id}
        className="min-h-11 rounded-md border border-rule bg-surface px-2 text-[0.95rem] text-ink"
      >
        {PERSONAS.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="min-h-11 rounded-md bg-accent px-3 text-[0.9rem] font-semibold text-accent-ink hover:opacity-90"
      >
        View
      </button>
    </form>
  );
}
