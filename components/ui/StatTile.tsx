interface StatTileProps {
  label: string;
  value: string;
  sub?: string;
  dotColor?: string;
  surface?: "card" | "inset";
}

/** Compact metric tile: muted label above a large bold tabular number. */
export function StatTile({ label, value, sub, dotColor, surface = "card" }: StatTileProps) {
  const bg = surface === "card" ? "bg-surface" : "bg-raised/60";
  return (
    <div className={`flex min-w-0 flex-col gap-1 rounded-xl px-4 py-3.5 ${bg}`}>
      <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
        {dotColor && <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: dotColor }} />}
        <span className="truncate">{label}</span>
      </span>
      <span className="text-2xl font-bold tracking-tight tabular-nums text-ink">{value}</span>
      {sub && <span className="text-xs tabular-nums text-ink-faint">{sub}</span>}
    </div>
  );
}
