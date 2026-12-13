"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { BoardCards } from "@/components/ui/BoardCards";
import { Segmented } from "@/components/ui/Segmented";

const subscribeNothing = () => () => {};

export interface FlopCardItem {
  href: string;
  cards: string[];
  boardName: string;
  summary: string;
}

export interface FlopTextureSection {
  id: string;
  title: string;
  cards: FlopCardItem[];
}

export interface FlopPotSection {
  slug: string;
  label: string;
  groups: FlopTextureSection[];
}

interface FlopsBrowserProps {
  pots: FlopPotSection[];
  potLabel: string;
}

/**
 * Pot-type switcher over texture-grouped flop board cards. Inactive pot panels
 * stay in the DOM (hidden via CSS) so all 48 links remain in server HTML.
 */
export function FlopsBrowser({ pots, potLabel }: FlopsBrowserProps) {
  const initialSearch = useSyncExternalStore(
    subscribeNothing,
    () => window.location.search,
    () => "",
  );
  const [pickedPot, setPickedPot] = useState<string | null>(null);

  const urlPot = new URLSearchParams(initialSearch).get("spot");
  const validUrlPot = pots.find((p) => p.slug === urlPot)?.slug ?? null;
  const activePot = pickedPot ?? validUrlPot ?? pots[0].slug;

  function selectPot(slug: string) {
    setPickedPot(slug);
    const params = new URLSearchParams(window.location.search);
    params.set("spot", slug);
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Segmented
          ariaLabel={potLabel}
          value={activePot}
          onChange={selectPot}
          options={pots.map((p) => ({ value: p.slug, label: p.label }))}
        />
      </div>

      {pots.map((pot) => {
        const visible = pot.slug === activePot;
        return (
          <div key={pot.slug} className={visible ? "flex flex-col gap-6" : "hidden"}>
            {pot.groups.map((group) => (
              <section key={group.id} className="flex flex-col gap-3">
                <h2 className="text-base font-semibold text-ink">{group.title}</h2>
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                  {group.cards.map((card) => (
                    <li key={card.href}>
                      <Link
                        href={card.href}
                        className="flex h-full flex-col gap-2.5 rounded-xl bg-surface p-3.5 transition-colors hover:bg-raised"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <BoardCards cards={card.cards} size="sm" />
                          <span className="text-sm font-bold text-ink">{card.boardName}</span>
                        </div>
                        <span className="text-xs font-medium tabular-nums text-ink-muted">{card.summary}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        );
      })}
    </div>
  );
}
