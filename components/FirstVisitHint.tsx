"use client";

import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { useLocalePath, useMessages } from "@/lib/i18n/locale";
import { STARTER_SPOTS, type StarterSpot } from "@/lib/share/starterSpots";
import type { Spot } from "@/lib/share/spotLink";

const STORAGE_KEY = "gtoLite.hintDismissed";

function wasDismissed(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

interface FirstVisitHintProps {
  /** Opens a starter spot in-place without reloading the page; links still carry the full shareable URL. */
  onSelectSpot?: (spot: Spot) => void;
  /** The current query string (from encodeSpot), so an active preset can be marked. */
  activeQuery?: string;
  /** Server/hydration preview: always renders without touching localStorage. */
  staticPreview?: boolean;
}

/**
 * Compact first-screen value proposition and quick-start spot links, shown
 * until dismissed once in this browser so returning visitors aren't slowed down.
 */
export function FirstVisitHint({ onSelectSpot, activeQuery, staticPreview = false }: FirstVisitHintProps) {
  const t = useMessages();
  const home = useLocalePath("/");
  const about = useLocalePath("/about");
  const [dismissed, setDismissed] = useState(() => (staticPreview ? false : wasDismissed()));
  if (!staticPreview && dismissed) return null;

  function dismiss() {
    setDismissed(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // It stays closed until reload.
    }
  }

  function handlePresetClick(event: MouseEvent<HTMLAnchorElement>, preset: StarterSpot) {
    if (!onSelectSpot) return;
    // Let modified clicks (new tab, middle click) follow the real href.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onSelectSpot(preset.spot);
  }

  return (
    <section
      aria-label={t.hint.startersLabel}
      className="flex flex-col gap-1.5 rounded border border-line bg-surface px-2.5 py-2 sm:px-3"
    >
      <div className="flex items-start gap-2 text-xs text-ink-muted sm:items-center sm:text-sm">
        <p className="min-w-0 flex-1 break-keep leading-snug">
          <strong className="font-semibold text-ink">{t.hint.lead}</strong>
          {" — "}
          {t.hint.text}{" "}
          <Link href={about} className="whitespace-nowrap text-accent underline-offset-2 hover:underline">
            {t.hint.learnMore}
          </Link>
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t.hint.dismiss}
          className="-mr-1 -mt-0.5 shrink-0 rounded px-2 py-0.5 text-ink-muted hover:bg-raised hover:text-ink pointer-coarse:min-h-9 sm:mt-0"
        >
          ✕
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {STARTER_SPOTS.map((preset) => {
          const href = preset.query ? `${home}?${preset.query}` : home;
          const active = activeQuery !== undefined && preset.query === activeQuery;
          const tone = preset.featured
            ? "border-accent/60 bg-accent/15 font-medium text-ink hover:bg-accent/25"
            : active
              ? "border-line-strong bg-raised font-medium text-ink"
              : "border-line-strong bg-canvas/50 text-ink-muted hover:bg-raised hover:text-ink";
          return (
            <a
              key={preset.id}
              href={href}
              onClick={(event) => handlePresetClick(event, preset)}
              aria-current={active ? "page" : undefined}
              className={`inline-flex items-center rounded border px-2 py-1 text-xs leading-tight transition pointer-coarse:min-h-9 sm:px-2.5 ${tone}`}
            >
              {t.hint.starters[preset.id]}
            </a>
          );
        })}
      </div>
    </section>
  );
}
