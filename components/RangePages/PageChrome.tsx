"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AboutLink, AppHeader } from "@/components/AppHeader";
import { LanguageToggle } from "@/components/Settings/LanguageToggle";
import { Chip } from "@/components/ui/Chip";
import { localePath } from "@/lib/i18n/paths";
import { useForcedLocale } from "@/lib/i18n/locale";
import { MESSAGES } from "@/lib/i18n/messages";
import { featuredLinks } from "@/lib/seo/featuredLinks";

/** Shared page title typography across reading pages (/ranges, /flops, /learn). */
export const PAGE_HEADING = "text-2xl font-bold tracking-tight text-ink";

/** Compact breadcrumb row above the page heading. */
export function PageBreadcrumb({ backHref, backLabel, current }: { backHref: string; backLabel: string; current: string }) {
  return (
    <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-faint">
      <Link href={backHref} className="transition-colors hover:text-ink">
        {backLabel}
      </Link>
      <span aria-hidden="true">/</span>
      <span className="text-ink-muted">{current}</span>
    </nav>
  );
}

/** The header over the reading pages (/ranges, /flops, /learn), the column they share, and a footer of the most studied spots. */
export function PageChrome({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-4 pb-20">
      <AppHeader homeLink>
        <AboutLink />
        <LanguageToggle />
      </AppHeader>
      {children}
      <PopularSpots />
    </div>
  );
}

function PopularSpots() {
  // In the page's own language, like the content above it, so the server's HTML is what readers keep.
  const locale = useForcedLocale() ?? "en";
  const t = MESSAGES[locale];
  return (
    <footer className="mt-2 flex flex-col gap-3 border-t border-line pt-6">
      <h2 className="text-sm font-semibold text-ink-muted">{t.nav.popular}</h2>
      <ul className="flex flex-wrap gap-2">
        {featuredLinks(locale).map((link) => (
          <li key={link.path}>
            <Chip href={localePath(locale, link.path)} size="sm">
              {link.label}
            </Chip>
          </li>
        ))}
      </ul>
    </footer>
  );
}
