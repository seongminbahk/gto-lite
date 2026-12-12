import { describe, expect, it } from "vitest";
import { conceptsForFlop, conceptsForRange, flopPagesForRange, flopSpotsForRange, rangePagesForFlop } from "./crossLinks";
import { FLOP_DATA } from "./flopData";
import { allFlopPages, FLOP_BOARDS, FLOP_SPOTS, type FlopPage } from "./flopPages";
import { hasConcept } from "./learnContent";
import { allSpotPages, spotPath, type SpotPage } from "./spotPages";

const spot = (slug: string) => FLOP_SPOTS.find((s) => s.slug === slug)!;
const flop = (spotSlug: string, boardSlug: string): FlopPage => ({ spot: spot(spotSlug), board: FLOP_BOARDS.find((b) => b.slug === boardSlug)! });
const BTN_OPEN: SpotPage = { format: "cash-6max", stackBb: 100, seat: "BTN", kind: "open" };
const BB_VS_BTN: SpotPage = { format: "cash-6max", stackBb: 100, seat: "BB", kind: "vs-open", opener: "BTN" };

describe("range and flop pages", () => {
  it("leads a flop pot back to the opener's open and the other player's answer", () => {
    expect(rangePagesForFlop(spot("btn-vs-bb")).map(spotPath)).toEqual([spotPath(BTN_OPEN), spotPath(BB_VS_BTN)]);
    expect(rangePagesForFlop(spot("bb-3bet-vs-btn")).map(spotPath)).toEqual([spotPath(BTN_OPEN), spotPath(BB_VS_BTN)]);
  });

  it("links every flop pot to range pages that exist", () => {
    const paths = new Set(allSpotPages().map(spotPath));
    for (const s of FLOP_SPOTS) {
      expect(rangePagesForFlop(s).length, s.slug).toBeGreaterThan(0);
      for (const page of rangePagesForFlop(s)) expect(paths.has(spotPath(page)), spotPath(page)).toBe(true);
    }
  });

  it("goes from those range pages to both pots, and from no other", () => {
    expect(flopSpotsForRange(BTN_OPEN).map((s) => s.slug)).toEqual(["btn-vs-bb", "bb-3bet-vs-btn"]);
    expect(flopSpotsForRange(BB_VS_BTN).map((s) => s.slug)).toEqual(["btn-vs-bb", "bb-3bet-vs-btn"]);
    expect(flopSpotsForRange({ format: "mtt", stackBb: 100, seat: "BTN", kind: "open" })).toEqual([]);
    expect(flopSpotsForRange({ format: "cash-6max", stackBb: 100, seat: "CO", kind: "open" })).toEqual([]);
  });

  it("shows a few solved flops of each pot, only ones that have pages", () => {
    const pages = flopPagesForRange(BTN_OPEN, FLOP_DATA);
    const existing = new Set(allFlopPages(FLOP_DATA).map((p) => `${p.spot.slug}/${p.board.slug}`));
    expect(pages.length).toBeGreaterThan(0);
    expect(pages.length).toBeLessThanOrEqual(12);
    for (const p of pages) expect(existing.has(`${p.spot.slug}/${p.board.slug}`)).toBe(true);
    expect(new Set(pages.map((p) => p.spot.slug))).toEqual(new Set(["btn-vs-bb", "bb-3bet-vs-btn"]));
  });

  it("skips flops with no solved data", () => {
    expect(flopPagesForRange(BTN_OPEN, { generatedAt: "", spots: {} })).toEqual([]);
  });
});

describe("concept links", () => {
  it("names a few concepts that exist for every range and flop page", () => {
    for (const page of allSpotPages()) {
      const ids = conceptsForRange(page);
      expect(ids.length, spotPath(page)).toBeGreaterThan(0);
      expect(ids.length).toBeLessThanOrEqual(4);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(hasConcept(id), id).toBe(true);
    }
    for (const page of allFlopPages(FLOP_DATA)) {
      const ids = conceptsForFlop(page);
      expect(ids.length).toBeGreaterThan(0);
      expect(ids.length).toBeLessThanOrEqual(4);
      for (const id of ids) expect(hasConcept(id), id).toBe(true);
    }
  });

  it("fits the concepts to the format, the stack and the kind of spot", () => {
    expect(conceptsForRange({ format: "mtt", stackBb: 10, seat: "BTN", kind: "open" })).toContain("push-fold");
    expect(conceptsForRange({ format: "mtt-bubble", stackBb: 10, seat: "CO", kind: "open" })).toContain("icm");
    expect(conceptsForRange(BTN_OPEN)).toContain("rake");
    expect(conceptsForRange(BB_VS_BTN)).toContain("pot-odds-mdf");
    expect(conceptsForRange({ format: "cash-6max", stackBb: 100, seat: "SB", kind: "open" })).toContain("blind-vs-blind");
  });

  it("fits a flop's concepts to its texture and pot, the notes using it as an example first", () => {
    expect(conceptsForFlop(flop("btn-vs-bb", "a94-monotone"))[0]).toBe("monotone-board");
    expect(conceptsForFlop(flop("btn-vs-bb", "kk7-rainbow"))).toContain("paired-board");
    expect(conceptsForFlop(flop("bb-3bet-vs-btn", "q94-rainbow"))).toContain("three-bet-pot");
    expect(conceptsForFlop(flop("btn-vs-bb", "k72-rainbow"))).toEqual(expect.arrayContaining(["small-bet", "ip-cbet"]));
  });
});
