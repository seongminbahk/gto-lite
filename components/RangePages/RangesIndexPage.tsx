import type { Locale } from "@/lib/i18n/messages";
import { localePath } from "@/lib/i18n/paths";
import { rangeCopy } from "@/lib/seo/rangeCopy";
import { openersBefore, RANGE_FORMATS, spotPath, type SpotPage } from "@/lib/seo/spotPages";
import { solveSpotPage } from "@/lib/seo/spotSolve";
import { rangeStats } from "@/lib/seo/spotSummary";
import { LEARN_COPY, LEARN_PATH } from "@/lib/seo/learnContent";
import { flopCopy } from "@/lib/seo/flopCopy";
import { FLOPS_INDEX_PATH } from "@/lib/seo/flopPages";
import { DisclosureCard, PAGE_HEADING } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { PageChrome } from "./PageChrome";
import { RangesBrowser, type RangeCardItem, type RangeFormatSection, type RangeStackGroup } from "./RangesBrowser";

interface SpotNumbers {
  playedShare: number;
  raiseShare: number;
  callShare: number;
  allinShare: number;
  pushFold: boolean;
}

const spotNumbersCache = new Map<string, SpotNumbers>();

function spotNumbers(page: SpotPage): SpotNumbers {
  const key = spotPath(page);
  const hit = spotNumbersCache.get(key);
  if (hit) return hit;
  const solved = solveSpotPage(page);
  const stats = rangeStats(solved.hands);
  const value: SpotNumbers = {
    playedShare: 1 - stats.share.fold,
    raiseShare: stats.share.raise,
    callShare: stats.share.call,
    allinShare: stats.share.allin,
    pushFold: stats.pushFold,
  };
  spotNumbersCache.set(key, value);
  return value;
}

function buildCard(locale: Locale, page: SpotPage, label: string): RangeCardItem {
  const copy = rangeCopy(locale);
  const numbers = spotNumbers(page);
  const sub = page.kind === "vs-open" ? copy.index.continueAction : numbers.pushFold ? copy.index.pushAction : copy.index.openAction;
  return {
    href: localePath(locale, spotPath(page)),
    label,
    sub,
    playedShare: numbers.playedShare,
    raiseShare: numbers.raiseShare,
    callShare: numbers.callShare,
    allinShare: numbers.allinShare,
  };
}

function buildSections(locale: Locale): RangeFormatSection[] {
  const copy = rangeCopy(locale);
  return RANGE_FORMATS.map((format) => {
    const allStacks = Array.from(new Set([...format.stacks, ...format.vsOpen.stacks])).sort((a, b) => a - b);
    const stacks: RangeStackGroup[] = allStacks.map((stackBb) => {
      const openCards = format.stacks.includes(stackBb)
        ? format.seats.map((seat) => buildCard(locale, { format: format.slug, stackBb, seat, kind: "open" }, seat))
        : [];
      const vsOpenGroups = format.vsOpen.stacks.includes(stackBb)
        ? format.vsOpen.defenders.map((defender) => ({
            defender,
            cards: openersBefore(format, defender).map((opener) =>
              buildCard(locale, { format: format.slug, stackBb, seat: defender, kind: "vs-open", opener }, `${defender} vs ${opener}`),
            ),
          }))
        : [];
      return { stackBb, openCards, vsOpenGroups, vsOpenHeading: copy.index.vsOpenHeading(stackBb) };
    });

    // Prefer 100bb when available (e.g. MTT and 6-max cash), else the first stack with open charts.
    const defaultStackBb = allStacks.includes(100) ? 100 : (format.stacks[0] ?? allStacks[0]);
    return { slug: format.slug, label: copy.formatShort[format.slug], stacks, defaultStackBb };
  });
}

/** Guided preflop chart index: format tabs -> stack chips -> visual seat cards, with full link HTML for crawlers. */
export function RangesIndexPage({ locale }: { locale: Locale }) {
  const copy = rangeCopy(locale);
  const sections = buildSections(locale);

  return (
    <PageChrome>
      <div className="flex flex-col gap-2">
        <h1 className={PAGE_HEADING}>{copy.index.heading}</h1>
        <p className="break-keep text-sm leading-relaxed text-ink-muted">{copy.index.lead}</p>
      </div>

      <RangesBrowser
        sections={sections}
        labels={{
          formatLabel: copy.index.formatLabel,
          stackLabel: copy.index.stackLabel,
          openHeading: copy.index.openHeading,
        }}
      />

      <div className="flex flex-wrap gap-2">
        <Chip href={localePath(locale, FLOPS_INDEX_PATH)}>{flopCopy(locale).index.heading} →</Chip>
        <Chip href={localePath(locale, LEARN_PATH)}>{LEARN_COPY[locale].heading} →</Chip>
      </div>

      <DisclosureCard title={copy.index.aboutHeading}>
        {copy.index.intro.map((line) => (
          <p key={line} className="text-sm leading-relaxed text-ink-muted">
            {line}
          </p>
        ))}
      </DisclosureCard>
    </PageChrome>
  );
}
