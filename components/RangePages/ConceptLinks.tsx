import Link from "next/link";
import type { Locale } from "@/lib/i18n/messages";
import { localePath } from "@/lib/i18n/paths";
import { conceptTitle } from "@/lib/seo/learnContent";
import { conceptPath } from "@/lib/seo/learnPath";

/** Entries on the /learn page, by name. */
export function ConceptLinks({ heading, ids, locale }: { heading: string; ids: string[]; locale: Locale }) {
  if (ids.length === 0) return null;
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-base font-semibold text-ink">{heading}</h2>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {ids.map((id) => (
          <li key={id}>
            <Link href={localePath(locale, conceptPath(id))} className="font-semibold text-accent underline-offset-4 hover:underline">
              {conceptTitle(id, locale)}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
