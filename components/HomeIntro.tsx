import Link from "next/link";
import type { Locale } from "@/lib/i18n/messages";
import { localePath } from "@/lib/i18n/paths";
import { featuredLinks } from "@/lib/seo/featuredLinks";
import { FLOPS_INDEX_PATH } from "@/lib/seo/flopPages";
import { LEARN_PATH } from "@/lib/seo/learnPath";
import { rangeCopy } from "@/lib/seo/rangeCopy";
import { siteCopy } from "@/lib/seo/siteCopy";
import { RANGES_INDEX_PATH } from "@/lib/seo/spotPages";

const LINK = "font-semibold text-accent underline-offset-4 hover:underline";

/**
 * What the site is, in words the server renders: below the solver, so the
 * first screen stays the tool, and in the HTML, so search engines read it.
 * Links to every reading section and the most studied spots by name.
 */
export function HomeIntro({ locale }: { locale: Locale }) {
  const copy = siteCopy(locale);
  const sections = [
    { path: RANGES_INDEX_PATH, label: rangeCopy(locale).browseCharts },
    { path: FLOPS_INDEX_PATH, label: copy.flopsLink },
    { path: LEARN_PATH, label: copy.learnLink },
    { path: "/about", label: copy.aboutLink },
  ];
  return (
    <section aria-labelledby="home-intro" className="mx-auto flex w-full max-w-6xl flex-col gap-2 border-t border-line px-4 py-6 lg:px-6">
      <h1 id="home-intro" className="text-base font-semibold text-ink">
        {copy.heading}
      </h1>
      {copy.intro.map((paragraph) => (
        <p key={paragraph} className="max-w-3xl text-sm text-ink-muted">
          {paragraph}
        </p>
      ))}
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {sections.map((section) => (
          <li key={section.path}>
            <Link href={localePath(locale, section.path)} className={LINK}>
              {section.label}
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mt-2 text-sm font-semibold text-ink">{copy.popularHeading}</h2>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {featuredLinks(locale).map((link) => (
          <li key={link.path}>
            <Link href={localePath(locale, link.path)} className={LINK}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
