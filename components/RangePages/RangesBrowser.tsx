"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { ACTION_COLORS } from "@/components/RangeGrid/colorLegend";
import { Chip } from "@/components/ui/Chip";
import { Segmented } from "@/components/ui/Segmented";
import { formatPercent } from "@/lib/format";
import type { RangeFormatSlug } from "@/lib/seo/spotPages";

const subscribeNothing = () => () => {};

export interface RangeCardItem {
  href: string;
  label: string;
  sub: string;
  playedShare: number;
  raiseShare: number;
  callShare: number;
  allinShare: number;
}

export interface RangeStackGroup {
  stackBb: number;
  openCards: RangeCardItem[];
  vsOpenGroups: { defender: string; cards: RangeCardItem[] }[];
  vsOpenHeading: string;
}

export interface RangeFormatSection {
  slug: RangeFormatSlug;
  label: string;
  stacks: RangeStackGroup[];
  defaultStackBb: number;
}

interface RangesBrowserProps {
  sections: RangeFormatSection[];
  labels: {
    formatLabel: string;
    stackLabel: string;
    openHeading: string;
  };
}

/**
 * Interactive format -> stack -> seat card browser. Every format and stack's
 * links stay in the DOM (inactive panels hidden via CSS) so crawlers receive
 * the complete link graph in server HTML.
 */
export function RangesBrowser({ sections, labels }: RangesBrowserProps) {
  const initialSearch = useSyncExternalStore(
    subscribeNothing,
    () => window.location.search,
    () => "",
  );
  const [pickedFormat, setPickedFormat] = useState<RangeFormatSlug | null>(null);
  const [stackByFormat, setStackByFormat] = useState<Record<string, number>>({});

  const params = new URLSearchParams(initialSearch);
  const urlFormat = sections.find((sec) => sec.slug === params.get("f"))?.slug ?? null;
  const activeFormat = pickedFormat ?? urlFormat ?? sections[0].slug;
  const currentSection = sections.find((s) => s.slug === activeFormat) ?? sections[0];

  const urlStackNum = Number(params.get("s"));
  const urlStack =
    urlFormat === currentSection.slug || (!urlFormat && currentSection.slug === sections[0].slug)
      ? currentSection.stacks.find((st) => st.stackBb === urlStackNum)?.stackBb
      : undefined;
  const currentStack = stackByFormat[currentSection.slug] ?? urlStack ?? currentSection.defaultStackBb;

  function syncUrl(nextFormat: RangeFormatSlug, nextStack: number) {
    const nextParams = new URLSearchParams(window.location.search);
    nextParams.set("f", nextFormat);
    nextParams.set("s", String(nextStack));
    window.history.replaceState(null, "", `${window.location.pathname}?${nextParams.toString()}`);
  }

  function selectFormat(nextFormat: RangeFormatSlug) {
    setPickedFormat(nextFormat);
    const sec = sections.find((s) => s.slug === nextFormat) ?? sections[0];
    const nextStack = stackByFormat[nextFormat] ?? sec.defaultStackBb;
    syncUrl(nextFormat, nextStack);
  }

  function selectStack(nextStack: number) {
    setStackByFormat((prev) => ({ ...prev, [currentSection.slug]: nextStack }));
    syncUrl(currentSection.slug, nextStack);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <Segmented
          ariaLabel={labels.formatLabel}
          value={currentSection.slug}
          onChange={selectFormat}
          options={sections.map((s) => ({ value: s.slug, label: s.label }))}
        />

        <div role="group" aria-label={labels.stackLabel} className="flex flex-wrap gap-1.5">
          {currentSection.stacks.map((st) => (
            <Chip key={st.stackBb} active={st.stackBb === currentStack} onClick={() => selectStack(st.stackBb)} size="sm">
              {st.stackBb}bb
            </Chip>
          ))}
        </div>
      </div>

      {sections.map((section) => {
        const isCurrentFormat = section.slug === currentSection.slug;
        const activeStack = stackByFormat[section.slug] ?? section.defaultStackBb;
        return (
          <div key={section.slug} className={isCurrentFormat ? "flex flex-col gap-6" : "hidden"}>
            {section.stacks.map((stack) => {
              const isVisible = isCurrentFormat && stack.stackBb === activeStack;
              return (
                <div key={stack.stackBb} className={isVisible ? "flex flex-col gap-6" : "hidden"}>
                  {stack.openCards.length > 0 && (
                    <section className="flex flex-col gap-3">
                      <h2 className="text-base font-semibold text-ink">
                        {labels.openHeading} · {stack.stackBb}bb
                      </h2>
                      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                        {stack.openCards.map((card) => (
                          <li key={card.href}>
                            <RangeSpotCard card={card} />
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {stack.vsOpenGroups.length > 0 && (
                    <section className="flex flex-col gap-4">
                      <h2 className="text-base font-semibold text-ink">{stack.vsOpenHeading}</h2>
                      <div className="flex flex-col gap-4">
                        {stack.vsOpenGroups.map((group) => (
                          <div key={group.defender} className="flex flex-col gap-2">
                            <h3 className="text-xs font-semibold text-ink-faint">{group.defender}</h3>
                            <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                              {group.cards.map((card) => (
                                <li key={card.href}>
                                  <RangeSpotCard card={card} />
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function RangeSpotCard({ card }: { card: RangeCardItem }) {
  return (
    <Link
      href={card.href}
      className="flex h-full flex-col justify-between gap-2.5 rounded-xl bg-surface p-3.5 transition-colors hover:bg-raised"
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-bold text-ink">{card.label}</span>
        <span className="text-xs text-ink-faint">{card.sub}</span>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-xl font-bold tracking-tight tabular-nums text-ink">{formatPercent(card.playedShare)}</span>
        <div className="flex h-1.5 overflow-hidden rounded-full bg-sunken">
          {card.allinShare > 0.001 && <div style={{ width: `${card.allinShare * 100}%`, backgroundColor: ACTION_COLORS.allin }} />}
          {card.raiseShare > 0.001 && <div style={{ width: `${card.raiseShare * 100}%`, backgroundColor: ACTION_COLORS.raise }} />}
          {card.callShare > 0.001 && <div style={{ width: `${card.callShare * 100}%`, backgroundColor: ACTION_COLORS.call }} />}
        </div>
      </div>
    </Link>
  );
}
