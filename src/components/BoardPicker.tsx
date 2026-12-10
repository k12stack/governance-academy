import type { District } from "@/lib/types";

/** Plain GET form so it works without JavaScript. */
export function BoardPicker({ districts, current, action }: { districts: District[]; current: string; action: string }) {
  if (districts.length < 2) return null;
  return (
    <form method="get" action={action} className="no-print flex flex-wrap items-end gap-2">
      <label className="flex flex-col text-[0.9rem]">
        Board
        <select name="district" defaultValue={current} className="min-h-11 rounded-md border border-rule bg-surface px-2 text-ink">
          {districts.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="min-h-11 rounded-md border border-rule bg-surface px-3">
        Show
      </button>
    </form>
  );
}
