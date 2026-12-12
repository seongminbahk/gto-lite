"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { stripLocale } from "@/lib/i18n/paths";
import { useLocalePath, useMessages } from "@/lib/i18n/locale";
import { FLOPS_INDEX_PATH } from "@/lib/seo/flopPages";
import { LEARN_PATH } from "@/lib/seo/learnPath";
import { RANGES_INDEX_PATH } from "@/lib/seo/spotPages";

const LINK = "flex items-center rounded px-2 py-1 text-sm hover:bg-raised hover:text-ink pointer-coarse:min-h-9";

/** Is the page at `pathname` in the section that starts at `section`? */
export function inSection(pathname: string, section: string): boolean {
  const path = stripLocale(pathname);
  return path === section || path.startsWith(`${section}/`);
}

/** The site's three reading sections, on every page: range charts, flop strategy and concepts. */
export function SiteNav() {
  const t = useMessages();
  const pathname = usePathname() ?? "/";
  const links = [
    { path: RANGES_INDEX_PATH, href: useLocalePath(RANGES_INDEX_PATH), label: t.nav.ranges },
    { path: FLOPS_INDEX_PATH, href: useLocalePath(FLOPS_INDEX_PATH), label: t.nav.flops },
    { path: LEARN_PATH, href: useLocalePath(LEARN_PATH), label: t.nav.learn },
  ];
  return (
    <nav aria-label={t.nav.label}>
      <ul className="flex items-center gap-1">
        {links.map((link) => {
          const current = inSection(pathname, link.path);
          return (
            <li key={link.path}>
              <Link
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={`${LINK} ${current ? "font-medium text-ink" : "text-ink-muted"}`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
