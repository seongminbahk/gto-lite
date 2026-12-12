import type { Locale } from "@/lib/i18n/messages";
import { FLOPS_INDEX_PATH } from "./flopPages";
import { spotPath } from "./spotPages";

// Named links to the most studied pages, in words that say what is behind
// them. Light enough for client code: no page data, only addresses.

type Text = Record<Locale, string>;

export interface ConceptLink {
  label: Text;
  path: string;
}

export const BTN_OPEN: ConceptLink = {
  label: { en: "BTN open, 100bb cash", ko: "100bb 캐시 BTN 오픈" },
  path: spotPath({ format: "cash-6max", stackBb: 100, seat: "BTN", kind: "open" }),
};
export const BB_VS_BTN: ConceptLink = {
  label: { en: "BB vs BTN open, 100bb cash", ko: "100bb 캐시 BTN 오픈에 대한 BB" },
  path: spotPath({ format: "cash-6max", stackBb: 100, seat: "BB", kind: "vs-open", opener: "BTN" }),
};
export const PUSH_10: ConceptLink = {
  label: { en: "BTN push/fold, 10bb", ko: "10bb BTN 푸시/폴드" },
  path: spotPath({ format: "mtt", stackBb: 10, seat: "BTN", kind: "open" }),
};
export const SB_OPEN: ConceptLink = {
  label: { en: "SB first in, 100bb cash", ko: "100bb 캐시 SB 첫 진입" },
  path: spotPath({ format: "cash-6max", stackBb: 100, seat: "SB", kind: "open" }),
};
export const BUBBLE_10: ConceptLink = {
  label: { en: "CO push/fold on the bubble, 10bb", ko: "버블 10bb CO 푸시/폴드" },
  path: spotPath({ format: "mtt-bubble", stackBb: 10, seat: "CO", kind: "open" }),
};
export const MTT_20: ConceptLink = {
  label: { en: "BTN open, 20bb MTT", ko: "20bb 토너먼트 BTN 오픈" },
  path: spotPath({ format: "mtt", stackBb: 20, seat: "BTN", kind: "open" }),
};

/** A flop page, by its board's address and the pot's ("btn-vs-bb" unless named). */
export function flopLink(board: string, en: string, ko: string, spot = "btn-vs-bb"): ConceptLink {
  return { label: { en, ko }, path: `${FLOPS_INDEX_PATH}/cash-6max/${spot}/${board}` };
}

export const K72_SRP = flopLink("k72-rainbow", "K72 rainbow flop, BTN vs BB", "K72 레인보우 플랍, BTN vs BB");
export const K72_3BET = flopLink("k72-rainbow", "K72 rainbow flop, BB 3-bet pot", "K72 레인보우 플랍, BB 3벳 팟", "bb-3bet-vs-btn");

/** The pages linked from every page's footer and the home page: cash and tournament ranges, then flops. */
export const FEATURED_LINKS: ConceptLink[] = [BTN_OPEN, BB_VS_BTN, MTT_20, PUSH_10, BUBBLE_10, K72_SRP, K72_3BET];

export function featuredLinks(locale: Locale): { label: string; path: string }[] {
  return FEATURED_LINKS.map((link) => ({ label: link.label[locale], path: link.path }));
}
