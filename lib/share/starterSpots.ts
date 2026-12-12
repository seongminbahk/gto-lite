import { gameFormatById } from "@/lib/solveEngine/gameFormat";
import { CHIP_EV, icmById } from "@/lib/solveEngine/icm";
import { DEFAULT_RAKE_SETTINGS } from "@/lib/solveEngine/rake";
import { DEFAULT_SETTINGS, EMPTY_LINE, encodeSpot, type Spot } from "./spotLink";

export type StarterSpotId = "flop" | "cash6" | "icm20" | "pushFold";

export interface StarterSpot {
  id: StarterSpotId;
  /** Highlighted as the main one-click demonstration of the postflop solver. */
  featured?: boolean;
  spot: Spot;
  /** Query string produced by encodeSpot, without the leading "?". */
  query: string;
}

const cash6 = gameFormatById("cash-6")!;
const bubble = icmById("bubble")!;

function starter(id: StarterSpotId, spot: Spot, featured = false): StarterSpot {
  return { id, featured, spot, query: encodeSpot(spot) };
}

/**
 * Curated entry spots shown on the first screen so new visitors can jump
 * straight into a postflop solve, 6-max cash, tournament ICM, or exact
 * push/fold Nash ranges without clicking through a full table first.
 */
export const STARTER_SPOTS: readonly StarterSpot[] = [
  starter(
    "flop",
    {
      settings: { stackBb: 100, format: cash6, rake: DEFAULT_RAKE_SETTINGS, icm: CHIP_EV },
      path: [
        { actor: "LJ", action: "fold" },
        { actor: "HJ", action: "fold" },
        { actor: "CO", action: "fold" },
        { actor: "BTN", action: "raise" },
        { actor: "SB", action: "fold" },
        { actor: "BB", action: "call" },
      ],
      postflop: { board: ["Ks", "7d", "2c"], streets: [] },
    },
    true,
  ),
  starter("cash6", {
    settings: { stackBb: 100, format: cash6, rake: DEFAULT_RAKE_SETTINGS, icm: CHIP_EV },
    path: [],
    postflop: EMPTY_LINE,
  }),
  starter("icm20", {
    settings: { ...DEFAULT_SETTINGS, stackBb: 20, icm: bubble },
    path: [],
    postflop: EMPTY_LINE,
  }),
  starter("pushFold", {
    settings: { ...DEFAULT_SETTINGS, stackBb: 12, icm: CHIP_EV },
    path: [],
    postflop: EMPTY_LINE,
  }),
];
