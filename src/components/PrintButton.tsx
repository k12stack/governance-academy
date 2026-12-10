"use client";

export function PrintButton({ label = "Print" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-11 items-center rounded-md bg-accent px-3 font-semibold text-accent-ink"
    >
      {label}
    </button>
  );
}
