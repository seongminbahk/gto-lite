import type { MetadataRoute } from "next";
import type { Locale } from "@/lib/i18n/messages";
import { localePath } from "@/lib/i18n/paths";
import { RANGES_INDEX_PATH, allSpotPages, spotPath } from "@/lib/seo/spotPages";
import { siteUrl } from "@/lib/siteUrl";
import { LEARN_PATH } from "@/lib/seo/learnContent";
import { allFlopPages, FLOPS_INDEX_PATH, flopPath } from "@/lib/seo/flopPages";
import { FLOP_DATA } from "@/lib/seo/flopData";

type Page = {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
  /** When the page's content last changed, where that is known: the flop pages carry the date they were solved. */
  lastModified?: string;
};

const LOCALES: Locale[] = ["en", "ko"];

/** Every page by its English address; each is listed once per language, naming its twins. */
const PAGES: Page[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: RANGES_INDEX_PATH, changeFrequency: "monthly", priority: 0.8 },
  { path: LEARN_PATH, changeFrequency: "monthly", priority: 0.7 },
  { path: FLOPS_INDEX_PATH, changeFrequency: "monthly", priority: 0.8 },
  ...allSpotPages().map((page): Page => ({ path: spotPath(page), changeFrequency: "monthly", priority: 0.7 })),
  ...allFlopPages(FLOP_DATA).map((page): Page => ({ path: flopPath(page), changeFrequency: "monthly", priority: 0.7, lastModified: FLOP_DATA.generatedAt })),
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const url = (locale: Locale, path: string) => {
    const localized = localePath(locale, path);
    return localized === "/" ? base : `${base}${localized}`;
  };
  return PAGES.flatMap((page) =>
    LOCALES.map((locale) => ({
      url: url(locale, page.path),
      ...(page.lastModified ? { lastModified: page.lastModified } : {}),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: { languages: { en: url("en", page.path), ko: url("ko", page.path), "x-default": url("en", page.path) } },
    })),
  );
}
