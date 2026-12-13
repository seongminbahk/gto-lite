import { HAND_BY_LABEL, TOTAL_COMBOS } from "@/lib/handRange/handList";
import type { HandFrequency } from "@/types/rangeData";
import { formatPercent } from "@/lib/format";
import { ACTION_COLORS, ACTION_KEYS } from "@/components/RangeGrid/colorLegend";
import { useMessages } from "@/lib/i18n/locale";

function comboWeighted(hands: HandFrequency[], key: keyof typeof ACTION_COLORS): number {
  return hands.reduce((sum, h) => sum + (h[key] ?? 0) * (HAND_BY_LABEL.get(h.hand)?.combos ?? 0), 0);
}

export function ActionSummaryTiles({ hands }: { hands: HandFrequency[] }) {
  const t = useMessages();
  const combos = {
    fold: comboWeighted(hands, "fold"),
    call: comboWeighted(hands, "call"),
    raise: comboWeighted(hands, "raise"),
    allin: comboWeighted(hands, "allin"),
  };

  const tiles = ACTION_KEYS.filter((key) => combos[key] > 0.001);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-2">
        {tiles.map((key) => (
          <div key={key} className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-xl bg-surface px-3 py-1.5">
            <div className="flex items-center gap-1.5 text-xs text-ink-muted">
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: ACTION_COLORS[key] }} />
              {t.actionLegend[key]}
            </div>
            <div className="flex flex-wrap items-baseline justify-end gap-x-2">
              <span className="text-lg font-bold tabular-nums text-ink">{formatPercent(combos[key] / TOTAL_COMBOS)}</span>
              <span className="hidden text-xs tabular-nums text-ink-faint sm:inline">{t.common.combos(combos[key].toFixed(1))}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="flex h-1.5 overflow-hidden rounded-full bg-raised">
        {tiles
          .filter((key) => key !== "fold")
          .map((key) => (
            <div key={key} style={{ flex: `${combos[key]} 0 0`, backgroundColor: ACTION_COLORS[key] }} />
          ))}
        <div style={{ flex: `${combos.fold} 0 0` }} />
      </div>
    </div>
  );
}
