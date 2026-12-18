export function ProgressBar({
  value,
  color = "var(--color-primary)",
  height = 4,
  className = "",
  label,
}: {
  value: number; // 0-100
  /** Accessible name for the progress bar (what is progressing). */
  label?: string;
  color?: string;
  height?: number;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-line ${className}`}
      style={{ height }}
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

/** Segmented bar like the daily-goal tracker: n segments, `filled` of them lit. */
export function SegmentBar({ total, filled }: { total: number; filled: number }) {
  return (
    <div className="flex flex-1 gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className={`h-[5px] flex-1 rounded-full ${i < filled ? "bg-primary" : "bg-line"}`} />
      ))}
    </div>
  );
}
