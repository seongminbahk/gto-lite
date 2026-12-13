"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { BUTTON_SECONDARY, BUTTON_SM } from "@/lib/ui/buttons";

export interface ConceptLinkItem {
  href: string;
  label: string;
}

export interface ConceptEntry {
  id: string;
  title: string;
  lead: string;
  note: string;
  links: ConceptLinkItem[];
}

export interface ConceptGroupSection {
  id: string;
  title: string;
  concepts: ConceptEntry[];
}

interface ConceptCardsProps {
  groups: ConceptGroupSection[];
  contentsLabel: string;
  tryItLabel: string;
}

function openConceptById(id: string) {
  if (!id) return;
  const el = document.getElementById(id);
  if (el instanceof HTMLDetailsElement) {
    el.open = true;
    el.scrollIntoView?.({ block: "start" });
  }
}

/**
 * Topic overview cards (replacing the flat 30-chip list) paired with
 * collapsible `<details>` concept cards that auto-open when navigated to via
 * `#concept-id`. Full copy stays in server HTML for search indexing.
 */
export function ConceptCards({ groups, contentsLabel, tryItLabel }: ConceptCardsProps) {
  useEffect(() => {
    const syncHash = () => openConceptById(decodeURIComponent(window.location.hash.slice(1)));
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <nav aria-label={contentsLabel}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {groups.map((group) => (
            <Card key={group.id} as="div" className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-2">
                <a href={`#group-${group.id}`} className="text-base font-bold text-ink transition-colors hover:text-accent">
                  {group.title}
                </a>
                <span className="rounded-full bg-raised px-2 py-0.5 text-xs font-semibold tabular-nums text-ink-faint">
                  {group.concepts.length}
                </span>
              </div>
              <ul className="flex flex-wrap gap-1.5">
                {group.concepts.map((concept) => (
                  <li key={concept.id}>
                    <a
                      href={`#${concept.id}`}
                      onClick={() => openConceptById(concept.id)}
                      className="inline-flex items-center rounded-full bg-raised px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-raised-strong hover:text-ink pointer-coarse:min-h-9"
                    >
                      {concept.title}
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </nav>

      <div className="flex flex-col gap-7">
        {groups.map((group) => (
          <section key={group.id} id={`group-${group.id}`} className="flex scroll-mt-4 flex-col gap-3">
            <h2 className="text-xl font-bold tracking-tight text-ink">{group.title}</h2>
            <div className="flex flex-col gap-2.5">
              {group.concepts.map((concept) => (
                <details key={concept.id} id={concept.id} className="group scroll-mt-4 rounded-xl bg-surface">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-3 p-4 sm:px-5 sm:py-4 [&::-webkit-details-marker]:hidden">
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <h3 className="text-base font-semibold text-ink">{concept.title}</h3>
                      <p className="text-sm leading-relaxed text-ink-muted group-open:hidden">{concept.lead}</p>
                    </div>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      className="mt-0.5 size-5 shrink-0 text-ink-faint transition-transform duration-150 group-open:rotate-180"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 7.5 10 12.5 15 7.5" />
                    </svg>
                  </summary>
                  <div className="flex flex-col gap-3 border-t border-line px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4">
                    <p className="text-sm leading-relaxed text-ink-muted">{concept.note}</p>
                    {concept.links.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-xs font-semibold text-ink-faint">{tryItLabel}</span>
                        {concept.links.map((link) => (
                          <Link key={link.href} href={link.href} className={`${BUTTON_SECONDARY} ${BUTTON_SM}`}>
                            {link.label} →
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
