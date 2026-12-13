const SUIT_SYMBOLS: Record<string, string> = { s: "♠", h: "♥", d: "♦", c: "♣" };

const SUIT_COLORS: Record<string, string> = {
  s: "text-[#d5d8dc]",
  h: "text-[#e27d7d]",
  d: "text-[#7fa6e0]",
  c: "text-[#7cc49b]",
};

const SIZE = {
  xs: "h-7 w-5 rounded-md text-[11px] gap-0",
  sm: "h-9 w-7 rounded-lg text-xs gap-0",
  md: "h-12 w-9 rounded-lg text-sm gap-0.5",
} as const;

interface BoardCardsProps {
  /** e.g. ["Ks", "7d", "2c"]. */
  cards: readonly string[];
  size?: keyof typeof SIZE;
  className?: string;
}

/** Visual flop/board cards using the app's four-color suit palette. */
export function BoardCards({ cards, size = "sm", className = "" }: BoardCardsProps) {
  const sizeClass = SIZE[size];
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center gap-1 ${className}`.trim()}>
      {cards.map((card) => {
        const rank = card[0];
        const suit = card[1];
        const symbol = SUIT_SYMBOLS[suit] ?? suit;
        const suitColor = SUIT_COLORS[suit] ?? "text-ink";
        return (
          <span
            key={card}
            data-card={card}
            className={`inline-flex flex-col items-center justify-center bg-raised font-bold leading-none ring-1 ring-inset ring-line-strong ${suitColor} ${sizeClass}`}
          >
            <span>{rank}</span>
            <span>{symbol}</span>
          </span>
        );
      })}
    </span>
  );
}
