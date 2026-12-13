import Link from "next/link";
import type { Locale } from "@/lib/i18n/messages";
import { localePath } from "@/lib/i18n/paths";
import { STRENGTH_BUCKETS } from "@/lib/explain/handStrength";
import { formatPercent } from "@/lib/format";
import { gameFormatById } from "@/lib/solveEngine/gameFormat";
import { DEFAULT_RAKE_SETTINGS } from "@/lib/solveEngine/rake";
import { CHIP_EV } from "@/lib/solveEngine/icm";
import { encodeSpot } from "@/lib/share/spotLink";
import { breadcrumbJsonLd, faqJsonLd, serializeJsonLd } from "@/lib/seo/jsonLd";
import { flopCopy } from "@/lib/seo/flopCopy";
import { FLOP_BOARDS, FLOP_SPOTS, FLOPS_INDEX_PATH, flopPath, type FlopBoardData, type FlopNodeSummary, type FlopPage, type FlopPagesData } from "@/lib/seo/flopPages";
import { PageBreadcrumb, PageChrome } from "@/components/RangePages/PageChrome";
import { ConceptLinks } from "@/components/RangePages/ConceptLinks";
import { BoardCards } from "@/components/ui/BoardCards";
import { Card, DisclosureCard, PAGE_HEADING } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { StatTile } from "@/components/ui/StatTile";
import { BET_COLOR_RAMP, POSTFLOP_ACTION_COLORS, RAISE_COLOR_RAMP } from "@/components/PostflopStrategy/postflopColorLegend";
import { BUTTON_MD, BUTTON_PRIMARY, TEXT_LINK } from "@/lib/ui/buttons";
import { conceptsForFlop, rangePagesForFlop } from "@/lib/seo/crossLinks";
import { rangeCopy } from "@/lib/seo/rangeCopy";
import { spotPath } from "@/lib/seo/spotPages";

type FlopAction = FlopNodeSummary["actions"][number];

const actionShare = (node: FlopNodeSummary, kind: FlopAction["kind"]) =>
  node.actions.filter((a) => a.kind === kind).reduce((sum, a) => sum + a.share, 0);

const aggressiveShare = (node: FlopNodeSummary) =>
  node.actions.filter((a) => a.kind === "bet" || a.kind === "raise" || a.kind === "allin").reduce((sum, a) => sum + a.share, 0);

function sampleRamp(ramp: string[], position: number, total: number): string {
  if (total <= 1) return ramp[Math.floor(ramp.length / 2)];
  return ramp[Math.round((position / (total - 1)) * (ramp.length - 1))];
}

function actionColors(actions: FlopAction[]): string[] {
  const betIndexes = actions.flatMap((a, i) => (a.kind === "bet" ? [i] : []));
  const raiseIndexes = actions.flatMap((a, i) => (a.kind === "raise" ? [i] : []));
  return actions.map((a, i) => {
    if (a.kind === "bet") return sampleRamp(BET_COLOR_RAMP, betIndexes.indexOf(i), betIndexes.length);
    if (a.kind === "raise") return sampleRamp(RAISE_COLOR_RAMP, raiseIndexes.indexOf(i), raiseIndexes.length);
    return POSTFLOP_ACTION_COLORS[a.kind];
  });
}

/** One flop in one pot: visual board, key numbers, horizontal bar breakdowns, and deeper notes below. */
export function FlopSpotPage({ locale, page, data, all }: { locale: Locale; page: FlopPage; data: FlopBoardData; all: FlopPagesData }) {
  const copy = flopCopy(locale);
  const href = (p: string) => localePath(locale, p);
  const solverQuery = encodeSpot({
    settings: { stackBb: 100, format: gameFormatById("cash-6")!, rake: DEFAULT_RAKE_SETTINGS, icm: CHIP_EV },
    path: page.spot.preflop,
    postflop: { board: page.board.cards, streets: [] },
  });
  const faq = copy.faq(page, data);
  const summaryLines = copy.summary(page, data);
  const crumbs = breadcrumbJsonLd([
    { name: copy.allFlops, path: href(FLOPS_INDEX_PATH) },
    { name: copy.heading(page), path: href(flopPath(page)) },
  ]);
  const otherBoards = FLOP_BOARDS.filter((b) => b.slug !== page.board.slug && all.spots[page.spot.slug]?.[b.slug]);
  const otherSpots = FLOP_SPOTS.filter((s) => s.slug !== page.spot.slug && all.spots[s.slug]?.[page.board.slug]);

  const rootCheck = actionShare(data.root, "check");
  const rootBet = aggressiveShare(data.root);
  const afterBet = aggressiveShare(data.afterCheck);
  const afterCheckBack = actionShare(data.afterCheck, "check");
  const defense = data.facingBet ? 1 - actionShare(data.facingBet, "fold") : null;
  const facingFold = data.facingBet ? actionShare(data.facingBet, "fold") : null;

  return (
    <PageChrome>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd(faq)) }} />

      <div className="flex flex-col gap-2">
        <PageBreadcrumb backHref={href(FLOPS_INDEX_PATH)} backLabel={copy.allFlops} current={copy.potName(page)} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className={`${PAGE_HEADING} min-w-0 flex-1`}>{copy.heading(page)}</h1>
          <BoardCards cards={page.board.cards} size="md" />
        </div>
      </div>

      <div className={`grid gap-2.5 sm:gap-3 ${data.facingBet ? "grid-cols-3" : "grid-cols-2"}`}>
        <StatTile
          label={copy.statCheck(data.root.seat)}
          value={formatPercent(rootCheck)}
          sub={rootBet >= 0.005 ? `${copy.statBet(data.root.seat)} ${formatPercent(rootBet)}` : undefined}
          dotColor={POSTFLOP_ACTION_COLORS.check}
        />
        <StatTile
          label={copy.statBet(data.afterCheck.seat)}
          value={formatPercent(afterBet)}
          sub={`${copy.actionName({ kind: "check", share: afterCheckBack })} ${formatPercent(afterCheckBack)}`}
          dotColor={POSTFLOP_ACTION_COLORS.bet}
        />
        {data.facingBet && defense !== null && facingFold !== null && (
          <StatTile
            label={copy.statDefense(data.facingBet.seat)}
            value={formatPercent(defense)}
            sub={`${copy.statFold} ${formatPercent(facingFold)}`}
            dotColor={POSTFLOP_ACTION_COLORS.call}
          />
        )}
      </div>

      <div>
        <a href={`${href("/")}?${solverQuery}`} className={`${BUTTON_PRIMARY} ${BUTTON_MD} w-full sm:w-auto`}>
          {copy.openInSolver}
        </a>
      </div>

      <RangeAdvantageCard locale={locale} data={data} />

      <NodeBarsCard locale={locale} heading={copy.nodeHeading.root(page)} node={data.root} />
      <NodeBarsCard locale={locale} heading={copy.nodeHeading.afterCheck(page)} node={data.afterCheck} />
      {data.facingBet && <NodeBarsCard locale={locale} heading={copy.nodeHeading.facingBet(page, data)} node={data.facingBet} />}

      <DisclosureCard title={copy.summaryHeading}>
        {summaryLines.map((line) => (
          <p key={line} className="text-sm leading-relaxed text-ink-muted">
            {line}
          </p>
        ))}
        <p className="border-t border-line pt-3 text-xs leading-relaxed text-ink-faint">{copy.method}</p>
      </DisclosureCard>

      <DisclosureCard title={copy.faqHeading}>
        <div className="flex flex-col gap-4">
          {faq.map((item) => (
            <div key={item.question} className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold text-ink">{item.question}</h3>
              <p className="text-sm leading-relaxed text-ink-muted">{item.answer}</p>
            </div>
          ))}
        </div>
      </DisclosureCard>

      <section className="flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-ink">{copy.otherBoards(page)}</h2>
          <Link href={href(FLOPS_INDEX_PATH)} className={`shrink-0 text-sm ${TEXT_LINK}`}>
            {copy.seeAll} →
          </Link>
        </div>
        <ul className="flex gap-2.5 overflow-x-auto pb-2">
          {otherBoards.map((board) => {
            const other = all.spots[page.spot.slug]?.[board.slug];
            return (
              <li key={board.slug} className="shrink-0">
                <Link
                  href={href(flopPath({ spot: page.spot, board }))}
                  className="flex flex-col gap-2 rounded-xl bg-surface px-3 py-2.5 transition-colors hover:bg-raised"
                >
                  <BoardCards cards={board.cards} size="xs" />
                  <span className="text-xs font-semibold text-ink">{copy.boardName({ spot: page.spot, board })}</span>
                  {other && (
                    <span className="text-xs tabular-nums text-ink-faint">
                      {other.afterCheck.seat} {formatPercent(aggressiveShare(other.afterCheck))}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {otherSpots.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <h2 className="text-base font-semibold text-ink">{copy.otherPot}</h2>
          <ul className="flex flex-wrap gap-2">
            {otherSpots.map((spot) => (
              <li key={spot.slug}>
                <Chip href={href(flopPath({ spot, board: page.board }))}>{copy.potName({ spot, board: page.board })}</Chip>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-2.5">
        <h2 className="text-base font-semibold text-ink">{copy.rangesLinkHeading}</h2>
        <ul className="flex flex-wrap gap-2">
          {rangePagesForFlop(page.spot).map((range) => (
            <li key={spotPath(range)}>
              <Chip href={href(spotPath(range))}>{rangeCopy(locale).spotLink(range)}</Chip>
            </li>
          ))}
        </ul>
      </section>

      <ConceptLinks heading={copy.conceptsHeading} ids={conceptsForFlop(page)} locale={locale} />
    </PageChrome>
  );
}

/** One head-to-head comparison bar for strong+ hands plus per-bucket paired bars. */
function RangeAdvantageCard({ locale, data }: { locale: Locale; data: FlopBoardData }) {
  const copy = flopCopy(locale);
  const oopSeat = data.root.seat;
  const ipSeat = data.afterCheck.seat;
  const oopStrong = data.root.buckets.nuts.share + data.root.buckets.strong.share;
  const ipStrong = data.afterCheck.buckets.nuts.share + data.afterCheck.buckets.strong.share;
  const strongTotal = oopStrong + ipStrong;
  const oopSplit = strongTotal > 0 ? (oopStrong / strongTotal) * 100 : 50;

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink">{copy.rangesHeading}</h2>
        <div className="flex items-center gap-3 text-xs font-semibold text-ink-muted">
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: POSTFLOP_ACTION_COLORS.check }} />
            {oopSeat}
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: POSTFLOP_ACTION_COLORS.bet }} />
            {ipSeat}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between text-xs tabular-nums">
          <span className="font-semibold text-ink">
            {oopSeat} {formatPercent(oopStrong)}
          </span>
          <span className="text-ink-faint">{copy.statStrongPlus}</span>
          <span className="font-semibold text-ink">
            {ipSeat} {formatPercent(ipStrong)}
          </span>
        </div>
        <div className="flex h-3 overflow-hidden rounded-full bg-sunken">
          <div style={{ width: `${oopSplit}%`, backgroundColor: POSTFLOP_ACTION_COLORS.check }} />
          <div style={{ width: `${100 - oopSplit}%`, backgroundColor: POSTFLOP_ACTION_COLORS.bet }} />
        </div>
      </div>

      <div className="flex flex-col gap-2.5 border-t border-line pt-3">
        {STRENGTH_BUCKETS.map((b) => {
          const oop = data.root.buckets[b].share;
          const ip = data.afterCheck.buckets[b].share;
          return (
            <div key={b} className="grid grid-cols-[4.5rem_1fr] items-center gap-3 text-xs">
              <span className="font-semibold text-ink">{copy.bucketName[b]}</span>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-sunken">
                    <div className="h-full rounded-full" style={{ width: `${oop * 100}%`, backgroundColor: POSTFLOP_ACTION_COLORS.check }} />
                  </div>
                  <span className="w-11 text-right tabular-nums text-ink-muted">{formatPercent(oop)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-sunken">
                    <div className="h-full rounded-full" style={{ width: `${ip * 100}%`, backgroundColor: POSTFLOP_ACTION_COLORS.bet }} />
                  </div>
                  <span className="w-11 text-right tabular-nums text-ink-muted">{formatPercent(ip)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs leading-relaxed text-ink-faint">{copy.bucketHint}</p>
    </Card>
  );
}

/** Stacked horizontal bar chart of action frequencies across hand-strength groups. */
function NodeBarsCard({ locale, heading, node }: { locale: Locale; heading: string; node: FlopNodeSummary }) {
  const copy = flopCopy(locale);
  const colors = actionColors(node.actions);
  const shown = node.actions.map((a, k) => ({ a, k, color: colors[k] })).filter(({ a }) => a.share >= 0.001 || node.actions.length <= 3);

  const rows: { key: string; label: string; shares: number[]; overall?: boolean }[] = [
    { key: "overall", label: copy.overall, shares: node.actions.map((a) => a.share), overall: true },
    ...STRENGTH_BUCKETS.filter((b) => node.buckets[b].share > 0).map((b) => ({
      key: b,
      label: copy.bucketName[b],
      shares: node.buckets[b].actions,
    })),
  ];

  return (
    <Card className="flex flex-col gap-3.5">
      <div className="flex flex-col gap-2">
        <h2 className="text-base font-semibold text-ink">{heading}</h2>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-muted">
          {shown.map(({ a, k, color }) => (
            <span key={k} className="inline-flex items-center gap-1.5 tabular-nums">
              <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: color }} />
              <span>{copy.actionName(a)}</span>
              <span className="font-semibold text-ink">{formatPercent(a.share)}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {rows.map((row) => {
          const topParts = shown
            .map(({ a, k }) => ({ label: copy.actionName(a), value: row.shares[k] ?? 0 }))
            .filter((part) => part.value >= 0.01)
            .sort((x, y) => y.value - x.value)
            .slice(0, 2);
          return (
            <div key={row.key} className={`flex flex-col gap-1 ${row.overall ? "border-b border-line pb-2.5" : ""}`}>
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className={row.overall ? "font-semibold text-ink" : "font-medium text-ink"}>{row.label}</span>
                <span className="truncate tabular-nums text-ink-muted">
                  {topParts.map((part, i) => (
                    <span key={part.label}>
                      {i > 0 && " · "}
                      {part.label} {formatPercent(part.value)}
                    </span>
                  ))}
                </span>
              </div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-sunken">
                {shown.map(({ k, color }) => {
                  const pct = (row.shares[k] ?? 0) * 100;
                  if (pct < 0.2) return null;
                  return <div key={k} style={{ width: `${pct}%`, backgroundColor: color }} />;
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
