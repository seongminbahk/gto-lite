import { FLOP_BOARDS, flopPath, FLOP_SPOTS, type FlopPage, type FlopPagesData, type FlopSpotDef } from "./flopPages";
import { conceptsLinkingTo, hasConcept } from "./learnContent";
import { allSpotPages, spotPath, type SpotPage } from "./spotPages";

// Links between the three kinds of reading page: a preflop range, the flops
// its pot reaches, and the concepts that explain both.

/** At most this many concept links under a page. */
const MAX_CONCEPTS = 4;

/** The flops are 100bb 6-max cash pots, so these are the range pages they start from. */
const FLOP_FORMAT = { format: "cash-6max", stackBb: 100 } as const;

const samePage = (a: SpotPage, b: SpotPage) => spotPath(a) === spotPath(b);
const exists = (page: SpotPage) => allSpotPages().some((p) => samePage(p, page));

/**
 * The preflop ranges that lead to a flop pot: the opener's open, then the
 * other player's answer to that open. A 3-bet pot starts the same way; the
 * defender's page holds the 3-bet.
 */
export function rangePagesForFlop(spot: FlopSpotDef): SpotPage[] {
  const opener = spot.preflop.find((step) => step.action === "raise")?.actor;
  if (!opener) return [];
  const defender = opener === spot.ip ? spot.oop : spot.ip;
  const pages: SpotPage[] = [
    { ...FLOP_FORMAT, seat: opener, kind: "open" },
    { ...FLOP_FORMAT, seat: defender, kind: "vs-open", opener },
  ];
  return pages.filter(exists);
}

/** The flop pots a range page leads to: those whose preflop goes through it. */
export function flopSpotsForRange(page: SpotPage): FlopSpotDef[] {
  return FLOP_SPOTS.filter((spot) => rangePagesForFlop(spot).some((p) => samePage(p, page)));
}

/** A spread of textures to show from a pot: high and dry, middling, connected, monotone, paired. */
const SAMPLE_BOARDS = ["a72-rainbow", "k72-rainbow", "qj8-two-tone", "986-two-tone", "a94-monotone", "kk7-rainbow"];

/** A few solved flops for each pot a range page leads to. */
export function flopPagesForRange(page: SpotPage, data: FlopPagesData): FlopPage[] {
  return flopSpotsForRange(page).flatMap((spot) =>
    FLOP_BOARDS.filter((board) => SAMPLE_BOARDS.includes(board.slug) && data.spots[spot.slug]?.[board.slug]).map((board) => ({ spot, board })),
  );
}

function pickConcepts(ids: string[]): string[] {
  return [...new Set(ids)].filter(hasConcept).slice(0, MAX_CONCEPTS);
}

/** The concepts that explain a range page: the ones using it as an example, then by format, stack and kind. */
export function conceptsForRange(page: SpotPage): string[] {
  const ids = conceptsLinkingTo(spotPath(page));
  const tournament = page.format !== "cash-6max";
  if (page.format === "mtt-bubble" || page.format === "mtt-final-table") ids.push("icm");
  if (tournament && page.stackBb <= 15) ids.push("push-fold");
  if (tournament) ids.push("ante");
  else ids.push("rake");
  if (page.kind === "vs-open") ids.push("pot-odds-mdf", "three-bet-pot");
  if (page.seat === "SB" || (page.seat === "BB" && page.opener === "SB")) ids.push("blind-vs-blind");
  return pickConcepts(ids);
}

/** The concepts that explain a flop page: the ones using it as an example, then by board texture and pot. */
export function conceptsForFlop(page: FlopPage): string[] {
  const ids = conceptsLinkingTo(flopPath(page));
  const ranks = page.board.cards.map((card) => card[0]);
  const suits = new Set(page.board.cards.map((card) => card[1]));
  if (suits.size === 1) ids.push("monotone-board");
  if (new Set(ranks).size < ranks.length) ids.push("paired-board");
  if (page.spot.threeBet) ids.push("three-bet-pot", "oop-raiser");
  else ids.push("ip-cbet", "range-advantage");
  return pickConcepts(ids);
}
