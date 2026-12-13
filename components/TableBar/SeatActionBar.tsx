import { useEffect, useRef, useState } from "react";
import type { ActionNode, ActionType, Position } from "@/types/rangeData";
import type { AvailableActions } from "@/types/solveApi";
import type { GameFormat } from "@/lib/solveEngine/gameFormat";
import { computeRoundActingOrder, previewQuickAction } from "@/lib/solveEngine/preview";
import { SeatBox } from "./SeatBox";

interface SeatActionBarProps {
  stackBb: number;
  format: GameFormat;
  actionPath: ActionNode[];
  activeSeat: Position | null;
  availableActions: AvailableActions | null;
  loading: boolean;
  onAction: (action: ActionType) => void;
  onRevisit: (globalIndex: number) => void;
  onQuickAction: (target: Position, action: ActionType) => void;
  /** Rendered as the last element in the same horizontally-scrolling row (e.g. the confirmed postflop board strip). */
  trailing?: React.ReactNode;
}

export function SeatActionBar({
  stackBb,
  format,
  actionPath,
  activeSeat,
  availableActions,
  loading,
  onAction,
  onRevisit,
  onQuickAction,
  trailing,
}: SeatActionBarProps) {
  const pendingSeats = activeSeat ? computeRoundActingOrder(actionPath, activeSeat, stackBb, format).slice(1) : [];
  const rowRef = useRef<HTMLDivElement>(null);
  const overflow = useScrollOverflow(rowRef);

  // Once a re-raise sends action back around the table, the row grows past
  // the viewport and the seat to act lands off-screen — keep it in view, or,
  // once the hand is over, show the latest action and the board.
  useEffect(() => {
    const row = rowRef.current;
    if (!row || loading) return;
    const activeBox = row.querySelector<HTMLElement>('[data-kind="active"]');
    if (activeBox) activeBox.scrollIntoView({ block: "nearest", inline: "nearest" });
    else row.scrollLeft = row.scrollWidth;
  }, [activeSeat, actionPath.length, loading]);

  return (
    <div className="relative">
      <div ref={rowRef} data-testid="seat-row" className="flex flex-nowrap items-start gap-1 overflow-x-auto border-b border-line pb-2">
        {actionPath.map((entry, globalIndex) => (
          <SeatBox
            key={`h-${globalIndex}`}
            kind="history"
            position={entry.actor}
            stackBb={stackBb}
            action={entry}
            onRevisit={() => onRevisit(globalIndex)}
          />
        ))}

        {activeSeat && (
          <SeatBox
            key="active"
            kind="active"
            position={activeSeat}
            stackBb={stackBb}
            availableActions={availableActions}
            loading={loading}
            onAction={onAction}
          />
        )}

        {pendingSeats.map((position) => (
          <SeatBox
            key={`p-${position}`}
            kind="pending"
            position={position}
            stackBb={stackBb}
            quickActions={activeSeat && !loading ? previewQuickAction(actionPath, activeSeat, position, stackBb, format) : null}
            onQuickAction={(action) => onQuickAction(position, action)}
          />
        ))}

        {trailing}
      </div>
      {/* On a phone the row runs past the screen's edges; a fade there says there's more to swipe to. */}
      <div
        aria-hidden
        data-testid="seat-row-fade-start"
        className={`pointer-events-none absolute top-0 bottom-px left-0 w-8 bg-linear-to-r from-canvas to-transparent transition-opacity ${overflow.start ? "opacity-100" : "opacity-0"}`}
      />
      <div
        aria-hidden
        data-testid="seat-row-fade-end"
        className={`pointer-events-none absolute top-0 bottom-px right-0 w-8 bg-linear-to-l from-canvas to-transparent transition-opacity ${overflow.end ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}

/** Whether a horizontally scrolling element has content hidden past its start and its end. */
function useScrollOverflow(ref: React.RefObject<HTMLElement | null>): { start: boolean; end: boolean } {
  const [overflow, setOverflow] = useState({ start: false, end: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const start = el.scrollLeft > 1;
      const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setOverflow((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    // The row's width changes with the screen, and its content with every action and each street portaled in.
    const resize = typeof ResizeObserver === "function" ? new ResizeObserver(update) : null;
    resize?.observe(el);
    const content = typeof MutationObserver === "function" ? new MutationObserver(update) : null;
    content?.observe(el, { childList: true, subtree: true });
    return () => {
      el.removeEventListener("scroll", update);
      resize?.disconnect();
      content?.disconnect();
    };
  }, [ref]);
  return overflow;
}
