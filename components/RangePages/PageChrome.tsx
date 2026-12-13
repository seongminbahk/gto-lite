"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AboutLink, AppHeader } from "@/components/AppHeader";
import { LanguageToggle } from "@/components/Settings/LanguageToggle";
import { localePath } from "@/lib/i18n/paths";
import { useForcedLocale } from "@/lib/i18n/locale";
import { MESSAGES } from "@/lib/i18n/messages";
import { featuredLinks } from "@/lib/seo/featuredLinks";

/** The header over the reading pages (/ranges, /flops, /learn), the column they share, and a footer of the most studied spots. */
export function PageChrome({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-3 pb-16">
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
    <footer className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
      <h2 className="text-sm font-semibold text-ink">{t.nav.popular}</h2>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {featuredLinks(locale).map((link) => (
          <li key={link.path}>
            <Link href={localePath(locale, link.path)} className="font-semibold text-accent underline-offset-4 hover:underline">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </footer>
  );
}
