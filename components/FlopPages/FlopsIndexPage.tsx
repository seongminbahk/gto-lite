import type { Locale } from "@/lib/i18n/messages";
import { localePath } from "@/lib/i18n/paths";
import { flopCopy } from "@/lib/seo/flopCopy";
import { FLOP_BOARDS, FLOP_SPOTS, flopPath, type FlopBoardDef, type FlopNodeSummary, type FlopPagesData } from "@/lib/seo/flopPages";
import { PageChrome } from "@/components/RangePages/PageChrome";
import { DisclosureCard, PAGE_HEADING } from "@/components/ui/Card";
import { FlopsBrowser, type FlopPotSection, type FlopTextureSection } from "./FlopsBrowser";

type TextureId = "high" | "middle" | "low" | "paired" | "monotone";

const TEXTURE_ORDER: readonly TextureId[] = ["high", "middle", "low", "paired", "monotone"];

function textureOf(board: FlopBoardDef): TextureId {
  const suits = new Set(board.cards.map((c) => c[1])).size;
  if (suits === 1) return "monotone";
  const ranks = board.cards.map((c) => c[0]);
  if (new Set(ranks).size < ranks.length) return "paired";
  if (ranks.includes("A") || ranks.includes("K")) return "high";
  if (ranks.includes("Q") || ranks.includes("J") || ranks.includes("T")) return "middle";
  return "low";
}

const wholePct = (share: number) => `${Math.round(share * 100)}%`;

const checkShare = (node: FlopNodeSummary) => node.actions.filter((a) => a.kind === "check").reduce((sum, a) => sum + a.share, 0);
const betShare = (node: FlopNodeSummary) =>
  node.actions.filter((a) => a.kind === "bet" || a.kind === "raise" || a.kind === "allin").reduce((sum, a) => sum + a.share, 0);

/** Every solved flop grouped by pot type and board texture, with visual cards and headline frequencies. */
export function FlopsIndexPage({ locale, data }: { locale: Locale; data: FlopPagesData }) {
  const copy = flopCopy(locale);

  const pots: FlopPotSection[] = FLOP_SPOTS.flatMap((spot) => {
    const boards = FLOP_BOARDS.filter((b) => data.spots[spot.slug]?.[b.slug]);
    if (boards.length === 0) return [];
    const groups: FlopTextureSection[] = TEXTURE_ORDER.flatMap((texture) => {
      const matching = boards.filter((b) => textureOf(b) === texture);
      if (matching.length === 0) return [];
      return [
        {
          id: texture,
          title: copy.index.textures[texture],
          cards: matching.map((board) => {
            const solved = data.spots[spot.slug][board.slug];
            return {
              href: localePath(locale, flopPath({ spot, board })),
              cards: board.cards,
              boardName: copy.boardName({ spot, board }),
              summary: copy.index.cardSummary(
                solved.root.seat,
                wholePct(checkShare(solved.root)),
                solved.afterCheck.seat,
                wholePct(betShare(solved.afterCheck)),
              ),
            };
          }),
        },
      ];
    });
    return [{ slug: spot.slug, label: copy.potName({ spot, board: boards[0] }), groups }];
  });

  return (
    <PageChrome>
      <div className="flex flex-col gap-2">
        <h1 className={PAGE_HEADING}>{copy.index.heading}</h1>
        <p className="break-keep text-sm leading-relaxed text-ink-muted">{copy.index.lead}</p>
      </div>

      <FlopsBrowser pots={pots} potLabel={copy.index.potLabel} />

      <DisclosureCard title={copy.index.aboutHeading}>
        {copy.index.intro.map((line) => (
          <p key={line} className="text-sm leading-relaxed text-ink-muted">
            {line}
          </p>
        ))}
        <p className="border-t border-line pt-3 text-xs leading-relaxed text-ink-faint">{copy.method}</p>
      </DisclosureCard>
    </PageChrome>
  );
}
