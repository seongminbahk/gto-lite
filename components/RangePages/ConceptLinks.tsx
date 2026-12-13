import type { Locale } from "@/lib/i18n/messages";
import { localePath } from "@/lib/i18n/paths";
import { conceptTitle } from "@/lib/seo/learnContent";
import { conceptPath } from "@/lib/seo/learnPath";
import { Chip } from "@/components/ui/Chip";

/** Entries on the /learn page, by name. */
export function ConceptLinks({ heading, ids, locale }: { heading: string; ids: string[]; locale: Locale }) {
  if (ids.length === 0) return null;
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="text-base font-semibold text-ink">{heading}</h2>
      <ul className="flex flex-wrap gap-2">
        {ids.map((id) => (
          <li key={id}>
            <Chip href={localePath(locale, conceptPath(id))}>{conceptTitle(id, locale)}</Chip>
          </li>
        ))}
      </ul>
    </section>
  );
}
