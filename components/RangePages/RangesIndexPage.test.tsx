import { afterEach, describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { fireEvent, render, screen } from "@testing-library/react";
import { LocaleProvider } from "@/lib/i18n/locale";
import { allSpotPages, spotPath } from "@/lib/seo/spotPages";
import { RangesBrowser, type RangeFormatSection } from "./RangesBrowser";
import { RangesIndexPage } from "./RangesIndexPage";

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

const MOCK_SECTIONS: RangeFormatSection[] = [
  {
    slug: "mtt",
    label: "MTT",
    defaultStackBb: 100,
    stacks: [
      { stackBb: 20, openCards: [], vsOpenGroups: [], vsOpenHeading: "20bb" },
      { stackBb: 100, openCards: [], vsOpenGroups: [], vsOpenHeading: "100bb" },
    ],
  },
  {
    slug: "cash-6max",
    label: "6-Max Cash",
    defaultStackBb: 100,
    stacks: [{ stackBb: 100, openCards: [], vsOpenGroups: [], vsOpenHeading: "100bb" }],
  },
];

describe("RangesBrowser", () => {
  it("reads initial ?f=&s= from the URL and updates it when switching format or stack", () => {
    window.history.replaceState(null, "", "/ranges?f=cash-6max&s=100");
    render(<RangesBrowser sections={MOCK_SECTIONS} labels={{ formatLabel: "Format", stackLabel: "Stack", openHeading: "Open" }} />);
    expect(screen.getByRole("tab", { name: "6-Max Cash" })).toHaveAttribute("aria-selected", "true");

    fireEvent.click(screen.getByRole("tab", { name: "MTT" }));
    expect(window.location.search).toBe("?f=mtt&s=100");

    fireEvent.click(screen.getByRole("button", { name: "20bb" }));
    expect(window.location.search).toBe("?f=mtt&s=20");
  });
});

describe("RangesIndexPage", () => {
  it("keeps every spot link and intro copy in the server HTML while showing the guided format/stack picker", () => {
    const html = renderToString(<RangesIndexPage locale="en" />);
    expect(html).toMatch(/<h1[^>]*>Preflop range charts<\/h1>/);
    expect(html).toContain('role="tablist"');
    expect(html).toContain("From 14bb down, the ranges are push/fold Nash solves");
    expect(html).toContain('href="/flops"');
    expect(html).toContain('href="/learn"');
    for (const page of allSpotPages()) {
      expect(html).toContain(`href="${spotPath(page)}"`);
    }
  }, 30_000);

  it("renders Korean copy and /ko spot links on the server", () => {
    const html = renderToString(
      <LocaleProvider locale="ko">
        <RangesIndexPage locale="ko" />
      </LocaleProvider>,
    );
    expect(html).toMatch(/<h1[^>]*>홀덤 프리플랍 레인지 차트<\/h1>/);
    expect(html).toContain('href="/ko/ranges/cash-6max/100bb/btn-open"');
    expect(html).toContain('href="/ko/flops"');
    expect(html).toContain('href="/ko/learn"');
    expect(html).toContain("14bb 이하는 푸시/폴드 내시 솔브이고");
  });
});
