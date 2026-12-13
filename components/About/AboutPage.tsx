"use client";

import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { LanguageToggle } from "@/components/Settings/LanguageToggle";
import { aboutContent } from "@/lib/i18n/aboutContent";
import { useLocale, useLocalePath } from "@/lib/i18n/locale";
import { rangeCopy } from "@/lib/seo/rangeCopy";
import { RANGES_INDEX_PATH } from "@/lib/seo/spotPages";
import { FEEDBACK_URL } from "@/lib/siteUrl";

const LIST = "flex flex-col gap-1.5 pl-5 text-base text-ink-muted";

/** What the tool does, how its numbers are made and where they fall short, in the language chosen in the header. */
export function AboutPage() {
  const locale = useLocale();
  const content = aboutContent(locale);
  const home = useLocalePath("/");
  const ranges = useLocalePath(RANGES_INDEX_PATH);
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-3 pb-16">
      <AppHeader homeLink>
        <LanguageToggle />
      </AppHeader>

      <div className="flex flex-col gap-3">
        <h1 className="text-xl font-semibold tracking-tight text-ink">{content.title}</h1>
        <p className="text-base text-ink">{content.lead}</p>
        <div>
          <Link href={home} className="inline-block rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong pointer-coarse:min-h-11">
            {content.openSolver}
          </Link>
          <Link href={ranges} className="ml-3 inline-block text-sm font-semibold text-accent underline-offset-4 hover:underline">
            {rangeCopy(locale).browseCharts}
          </Link>
        </div>
      </div>

      {content.sections.map((section) => (
        <section key={section.id} id={section.id} className="flex scroll-mt-4 flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">{section.heading}</h2>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph} className="text-base text-ink-muted">
              {paragraph}
            </p>
          ))}
          {section.items &&
            (section.ordered ? (
              <ol className={`${LIST} list-decimal`}>
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            ) : (
              <ul className={`${LIST} list-disc`}>
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ))}
          {section.id === "feedback" && (
            <p>
              <a href={FEEDBACK_URL} target="_blank" rel="noreferrer" className="text-base font-semibold text-accent underline-offset-4 hover:underline">
                {content.feedbackLink}
              </a>
            </p>
          )}
        </section>
      ))}
    </div>
  );
}
