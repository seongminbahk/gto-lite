import Link from "next/link";
import type { Locale } from "@/lib/i18n/messages";
import { localePath } from "@/lib/i18n/paths";
import { formatRangeText, weightsOfHands } from "@/lib/handRange/rangeText";
import { formatPercent } from "@/lib/format";
import { breadcrumbJsonLd, faqJsonLd, serializeJsonLd } from "@/lib/seo/jsonLd";
import { rangeCopy, type SpotComparison } from "@/lib/seo/rangeCopy";
import { edgeQuestions, mixedHandShares, rangeDiff } from "@/lib/seo/spotInsights";
import { otherSeats, otherStacks, relatedSpots, RANGES_INDEX_PATH, spotPath, type SpotPage } from "@/lib/seo/spotPages";
import type { NeighborSpot, SolvedSpot } from "@/lib/seo/spotSolve";
import { rangeStats, type RangeStats } from "@/lib/seo/spotSummary";
import { conceptsForRange, flopPagesForRange } from "@/lib/seo/crossLinks";
import { flopCopy } from "@/lib/seo/flopCopy";
import { FLOP_DATA } from "@/lib/seo/flopData";
import { FLOPS_INDEX_PATH, flopPath, FLOP_SPOTS } from "@/lib/seo/flopPages";
import { ACTION_COLORS } from "@/components/RangeGrid/colorLegend";
import { Card, DisclosureCard } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { StatTile } from "@/components/ui/StatTile";
import { BUTTON_MD, BUTTON_PRIMARY, TEXT_LINK } from "@/lib/ui/buttons";
import { ConceptLinks } from "./ConceptLinks";
import { PAGE_HEADING, PageBreadcrumb, PageChrome } from "./PageChrome";
import { StaticRangeChart } from "./StaticRangeChart";

const ACTIONS = ["raise", "call", "allin"] as const;

interface SummaryStat {
  label: string;
  value: string;
  sub?: string;
  dotColor?: string;
}

function buildStatTiles(page: SpotPage, stats: RangeStats, locale: Locale): SummaryStat[] {
  const copy = rangeCopy(locale);
  const names = copy.actionName(page.kind);
  if (page.kind === "vs-open") {
    const raiseTotal = stats.share.raise + stats.share.allin;
    const raiseLabel = stats.share.raise < 0.001 && stats.share.allin > 0 ? names.allin : names.raise;
    const raiseColor = stats.share.raise < 0.001 && stats.share.allin > 0 ? ACTION_COLORS.allin : ACTION_COLORS.raise;
    const raiseSub =
      stats.share.raise >= 0.001 && stats.share.allin >= 0.005 ? `${names.allin} ${formatPercent(stats.share.allin)}` : undefined;
    return [
      { label: names.call, value: formatPercent(stats.share.call), dotColor: ACTION_COLORS.call },
      { label: raiseLabel, value: formatPercent(raiseTotal), sub: raiseSub, dotColor: raiseColor },
      { label: copy.foldLabel, value: formatPercent(stats.share.fold), sub: copy.combosOf(stats.playedCombos), dotColor: ACTION_COLORS.fold },
    ];
  }

  const primaryAction = stats.pushFold ? "allin" : "raise";
  const primaryShare = stats.pushFold ? stats.share.allin : stats.share.raise + stats.share.allin;
  const primarySub =
    !stats.pushFold && stats.share.call >= 0.005
      ? `${names.call} ${formatPercent(stats.share.call)}`
      : !stats.pushFold && stats.share.allin >= 0.005
        ? `${names.allin} ${formatPercent(stats.share.allin)}`
        : undefined;
  return [
    { label: names[primaryAction], value: formatPercent(primaryShare), sub: primarySub, dotColor: ACTION_COLORS[primaryAction] },
    { label: copy.foldLabel, value: formatPercent(stats.share.fold), dotColor: ACTION_COLORS.fold },
    { label: copy.playedLabel, value: String(Math.round(stats.playedCombos)), sub: copy.combosOf(stats.playedCombos) },
  ];
}

/** One preflop spot as a page of its own: key stats, the chart, and deeper notes below. */
export function RangeSpotPage({
  locale,
  page,
  solved,
  neighbors,
}: {
  locale: Locale;
  page: SpotPage;
  solved: SolvedSpot;
  neighbors: { seat: NeighborSpot | null; stack: NeighborSpot | null };
}) {
  const copy = rangeCopy(locale);
  const stats = rangeStats(solved.hands);
  const statTiles = buildStatTiles(page, stats, locale);
  const sourceKind = solved.source === "nash-shove-fold" ? "exact" : "estimated";
  const compare = (n: NeighborSpot | null): SpotComparison | null => (n ? { other: n.page, diff: rangeDiff(solved.hands, n.hands) } : null);
  const comparisons = [compare(neighbors.seat), compare(neighbors.stack)].filter((c): c is SpotComparison => c !== null);
  const stackComparison = compare(neighbors.stack);
  const mixed = mixedHandShares(solved.hands);
  const faq = copy.faq(page, stats, edgeQuestions(solved.hands), stackComparison);
  const summaryLines = copy.summary(page, stats, { source: solved.source, openToBb: solved.openToBb });
  const crumbs = breadcrumbJsonLd([
    { name: copy.allCharts, path: href0(locale, RANGES_INDEX_PATH) },
    { name: copy.heading(page, stats), path: href0(locale, spotPath(page)) },
  ]);
  const href = (p: string) => localePath(locale, p);
  const solverHref = `${href("/")}${solved.solverQuery ? `?${solved.solverQuery}` : ""}`;
  const texts = ACTIONS.map((action) => ({ action, text: formatRangeText(weightsOfHands(solved.hands, action)) })).filter((t) => t.text);

  return (
    <PageChrome>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd(faq)) }} />

      <div className="flex flex-col gap-2">
        <PageBreadcrumb backHref={href(RANGES_INDEX_PATH)} backLabel={copy.allCharts} current={copy.formatShort[page.format]} />
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <h1 className={PAGE_HEADING}>{copy.heading(page, stats)}</h1>
          <Link
            href={href("/about#preflop")}
            title={copy.sourceTitle[sourceKind]}
            className="inline-flex items-center rounded-full bg-raised px-2.5 py-0.5 text-xs font-semibold text-ink-muted transition-colors hover:bg-raised-strong hover:text-ink"
          >
            {copy.sourceBadge[sourceKind]}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {statTiles.map((tile) => (
          <StatTile key={tile.label} label={tile.label} value={tile.value} sub={tile.sub} dotColor={tile.dotColor} />
        ))}
      </div>

      <Card className="p-3 sm:p-4">
        <StaticRangeChart hands={solved.hands} showSummary={false} />
      </Card>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <a href={solverHref} className={`${BUTTON_PRIMARY} ${BUTTON_MD} w-full sm:w-auto`}>
          {copy.openInSolver}
        </a>
        <Link href={href("/about#preflop")} className={`text-sm ${TEXT_LINK}`}>
          {copy.howMade}
        </Link>
      </div>

      <Card className="flex flex-col gap-4">
        <h2 className="text-base font-semibold text-ink">{copy.howToReadHeading}</h2>
        <div className="flex flex-col gap-2.5">
          {summaryLines.map((line) => (
            <p key={line} className="text-sm leading-relaxed text-ink-muted">
              {line}
            </p>
          ))}
        </div>

        {stats.edges.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-line pt-3">
            <h3 className="text-xs font-semibold text-ink-faint">{copy.weakestHeading}</h3>
            <ul className="flex flex-wrap gap-1.5">
              {stats.edges.map((e) => (
                <li key={e.category}>
                  <Chip size="sm">{e.hand}</Chip>
                </li>
              ))}
            </ul>
          </div>
        )}

        {mixed.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-line pt-3">
            <div className="flex flex-col gap-0.5">
              <h3 className="text-xs font-semibold text-ink-faint">{copy.mixedHeading}</h3>
              <p className="text-xs text-ink-faint">{copy.mixedHint}</p>
            </div>
            <ul className="flex flex-wrap gap-1.5">
              {mixed.map((m) => (
                <li key={m.hand}>
                  <Chip size="sm">
                    {m.hand} {formatPercent(m.played)}
                  </Chip>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      {comparisons.length > 0 && (
        <Card className="flex flex-col gap-2.5">
          <h2 className="text-base font-semibold text-ink">{copy.compareHeading}</h2>
          {comparisons.map((c) => (
            <p key={spotPath(c.other)} className="text-sm leading-relaxed text-ink-muted">
              {copy.compareLine(page, c)}{" "}
              <Link href={href(spotPath(c.other))} className={TEXT_LINK}>
                {c.other.stackBb !== page.stackBb ? `${c.other.stackBb}bb` : copy.seatChip(c.other)}
              </Link>
            </p>
          ))}
        </Card>
      )}

      <DisclosureCard title={copy.rangeText} subtitle={copy.rangeTextHint}>
        {texts.map(({ action, text }) => (
          <div key={action} className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-ink-muted">{copy.actionName(page.kind)[action]}</span>
            <pre className="select-all whitespace-pre-wrap break-words rounded-xl bg-sunken p-3 font-mono text-xs leading-relaxed text-ink">{text}</pre>
          </div>
        ))}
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

      <SpotLinks heading={copy.related(page)} pages={relatedSpots(page)} label={copy.relatedChip} href={href} />
      <SpotLinks heading={copy.otherStacks(page)} pages={otherStacks(page)} label={(p) => `${p.stackBb}bb`} href={href} />
      <SpotLinks heading={copy.otherSeats(page)} pages={otherSeats(page)} label={copy.seatChip} href={href} />
      <FlopLinks locale={locale} page={page} />
      <ConceptLinks heading={copy.conceptsHeading} ids={conceptsForRange(page)} locale={locale} />
    </PageChrome>
  );
}

const href0 = (locale: Locale, path: string) => localePath(locale, path);

function SpotLinks({ heading, pages, label, href }: { heading: string; pages: SpotPage[]; label: (p: SpotPage) => string; href: (path: string) => string }) {
  if (pages.length === 0) return null;
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="text-base font-semibold text-ink">{heading}</h2>
      <ul className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <li key={spotPath(p)}>
            <Chip href={href(spotPath(p))}>{label(p)}</Chip>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Solved flops from the pot this range leads to, a few per pot, and the way to all of them. */
function FlopLinks({ locale, page }: { locale: Locale; page: SpotPage }) {
  const pages = flopPagesForRange(page, FLOP_DATA);
  if (pages.length === 0) return null;
  const copy = flopCopy(locale);
  const href = (p: string) => localePath(locale, p);
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="text-base font-semibold text-ink">{rangeCopy(locale).flopsHeading}</h2>
      {FLOP_SPOTS.map((spot) => {
        const boards = pages.filter((p) => p.spot.slug === spot.slug);
        if (boards.length === 0) return null;
        return (
          <div key={spot.slug} className="flex flex-col gap-1.5">
            <h3 className="text-xs font-semibold text-ink-faint">{copy.potName(boards[0])}</h3>
            <ul className="flex flex-wrap gap-2">
              {boards.map((p) => (
                <li key={p.board.slug}>
                  <Chip href={href(flopPath(p))}>{copy.boardName(p)}</Chip>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      <Link href={href(FLOPS_INDEX_PATH)} className={`text-sm ${TEXT_LINK}`}>
        {copy.allFlops} →
      </Link>
    </section>
  );
}
