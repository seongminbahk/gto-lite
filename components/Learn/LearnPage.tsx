import type { Locale } from "@/lib/i18n/messages";
import { localePath } from "@/lib/i18n/paths";
import { definedTermSetJsonLd, serializeJsonLd } from "@/lib/seo/jsonLd";
import { conceptGroups, LEARN_COPY, LEARN_PATH } from "@/lib/seo/learnContent";
import { PageChrome } from "@/components/RangePages/PageChrome";
import { PAGE_HEADING } from "@/components/ui/Card";
import { ConceptCards, type ConceptGroupSection } from "./ConceptCards";

/** Extracts the first sentence of a note so collapsed cards stay one line scannable. */
function firstSentence(note: string): string {
  const match = note.match(/^.+?[.!?](?=\s|$)/);
  return match ? match[0] : note;
}

/** The concept notes as one glossary page: topic cards at the top, collapsible entries below, each anchored by its id. */
export function LearnPage({ locale }: { locale: Locale }) {
  const copy = LEARN_COPY[locale];
  const groups = conceptGroups();
  const terms = groups.flatMap((g) => g.concepts).map((c) => ({ id: c.id, name: c.title[locale], description: c.note[locale] }));

  const sections: ConceptGroupSection[] = groups.map((g) => ({
    id: g.id,
    title: g.title[locale],
    concepts: g.concepts.map((c) => ({
      id: c.id,
      title: c.title[locale],
      lead: firstSentence(c.note[locale]),
      note: c.note[locale],
      links: c.links.map((l) => ({ href: localePath(locale, l.path), label: l.label[locale] })),
    })),
  }));

  return (
    <PageChrome>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(definedTermSetJsonLd(copy.heading, localePath(locale, LEARN_PATH), terms)) }}
      />
      <div className="flex flex-col gap-2">
        <h1 className={PAGE_HEADING}>{copy.heading}</h1>
        <p className="break-keep text-sm leading-relaxed text-ink-muted">{copy.intro}</p>
      </div>
      <ConceptCards groups={sections} contentsLabel={copy.contents} tryItLabel={copy.tryIt} />
    </PageChrome>
  );
}
