import { afterEach, describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { fireEvent, render, screen } from "@testing-library/react";
import { LocaleProvider } from "@/lib/i18n/locale";
import { conceptGroups } from "@/lib/seo/learnContent";
import { LearnPage } from "./LearnPage";

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("LearnPage", () => {
  it("keeps all topic groups, full concept notes, JSON-LD, and chart links in the server HTML", () => {
    const html = renderToString(<LearnPage locale="en" />);
    expect(html).toMatch(/<h1[^>]*>Poker strategy concepts<\/h1>/);
    expect(html).toContain('"@type":"DefinedTermSet"');
    for (const group of conceptGroups()) {
      expect(html).toContain(group.title.en);
      for (const concept of group.concepts) {
        expect(html).toContain(`id="${concept.id}"`);
        expect(html).toContain(concept.title.en);
      }
    }
    expect(html).toContain('href="/flops/cash-6max/btn-vs-bb/k72-rainbow"');
  });

  it("renders Korean headings and /ko links on the server", () => {
    const html = renderToString(
      <LocaleProvider locale="ko">
        <LearnPage locale="ko" />
      </LocaleProvider>,
    );
    expect(html).toMatch(/<h1[^>]*>홀덤 전략 개념<\/h1>/);
    expect(html).toContain("보드 위의 레인지");
    expect(html).toContain('href="/ko/flops/cash-6max/btn-vs-bb/k72-rainbow"');
  });

  it("auto-opens a concept card when arriving with #concept-id or clicking a concept chip", () => {
    window.history.replaceState(null, "", "/learn#icm");
    render(<LearnPage locale="en" />);
    const icmDetails = document.getElementById("icm") as HTMLDetailsElement;
    expect(icmDetails.open).toBe(true);

    const rakeDetails = document.getElementById("rake") as HTMLDetailsElement;
    expect(rakeDetails.open).toBe(false);
    fireEvent.click(screen.getByRole("link", { name: "Rake and preflop ranges" }));
    expect(rakeDetails.open).toBe(true);
  });
});
