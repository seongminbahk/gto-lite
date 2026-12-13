import { useState } from "react";
import { formatPercent } from "@/lib/format";
import type { HandFrequency, RangeScenario } from "@/types/rangeData";
import { HandCell } from "./HandCell";
import { HandMatrixGrid, type HandMatrixLegendItem } from "./HandMatrixGrid";
import { ACTION_COLORS, ACTION_KEYS } from "./colorLegend";
import { useMessages } from "@/lib/i18n/locale";
import type { Messages } from "@/lib/i18n/messages";

interface RangeGridProps {
  scenario: Pick<RangeScenario, "hands">;
  /** Square on a desktop too, for a chart in a page that scrolls rather than one filling the screen. */
  alwaysSquare?: boolean;
}

function frequencyLine(frequency: HandFrequency, t: Messages): string {
  return ACTION_KEYS
    .map((key) => ({ label: t.actionLegend[key], value: frequency[key] ?? 0 }))
    .filter((action) => action.value > 0)
    .map((action) => `${action.label} ${formatPercent(action.value)}`)
    .join(" · ");
}

export function RangeGrid({ scenario, alwaysSquare }: RangeGridProps) {
  const t = useMessages();
  const legend: HandMatrixLegendItem[] = ACTION_KEYS.map((key) => ({ key, label: t.actionLegend[key], color: ACTION_COLORS[key] }));
  const [selectedHand, setSelectedHand] = useState<string | null>(null);
  const byHand = new Map(scenario.hands.map((h) => [h.hand, h]));
  const selected = selectedHand ? byHand.get(selectedHand) : undefined;

  return (
    <HandMatrixGrid
      renderCell={(hand) => (
        <HandCell
          hand={hand}
          frequency={byHand.get(hand)}
          isSelected={selectedHand === hand}
          onClick={() => setSelectedHand(selectedHand === hand ? null : hand)}
        />
      )}
      legend={legend}
      alwaysSquare={alwaysSquare}
      detail={
        // A phone shows the chart's top rows with its bottom edge off-screen, so the tapped hand's line stays pinned in view.
        <p data-testid="hand-detail" className="sticky bottom-0 z-10 min-h-5 bg-canvas py-2 text-sm font-medium tabular-nums text-ink-muted lg:hidden">
          {selected ? `${selected.hand}: ${frequencyLine(selected, t)}` : t.preflop.tapHand}
        </p>
      }
    />
  );
}
