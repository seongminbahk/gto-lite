import { afterEach, describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { fireEvent, render, screen } from "@testing-library/react";
import { LocaleProvider } from "@/lib/i18n/locale";
import { FLOP_DATA } from "@/lib/seo/flopData";
import { allFlopPages, flopPath } from "@/lib/seo/flopPages";
import { FlopsIndexPage } from "./FlopsIndexPage";

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("FlopsIndexPage", () => {
  it("keeps all 48 flop links and intro/method copy in server HTML while grouping boards visually by texture", () => {
    const html = renderToString(<FlopsIndexPage locale="en" data={FLOP_DATA} />);
    expect(html).toMatch(/<h1[^>]*>Flop strategy by board<\/h1>/);
    expect(html).toContain('role="tablist"');
    expect(html).toContain('data-card="Ks"');
    expect(html).toContain("High-card boards");
    expect(html).toContain("Paired boards");
    expect(html).toContain("Monotone boards");
    expect(html).toContain("Each page is one flop in one pot");
    // Visual cards appear before the collapsible explanation prose.
    expect(html.indexOf('data-card="Ks"')).toBeLessThan(html.indexOf("Each page is one flop in one pot"));
    for (const page of allFlopPages(FLOP_DATA)) {
      expect(html).toContain(`href="${flopPath(page)}"`);
    }
  });

  it("renders Korean texture headings and /ko links on the server", () => {
    const html = renderToString(
      <LocaleProvider locale="ko">
        <FlopsIndexPage locale="ko" data={FLOP_DATA} />
      </LocaleProvider>,
    );
    expect(html).toMatch(/<h1[^>]*>보드별 플랍 전략<\/h1>/);
    expect(html).toContain("높은 카드 보드");
    expect(html).toContain("모노톤 보드");
    expect(html).toContain('href="/ko/flops/cash-6max/btn-vs-bb/k72-rainbow"');
  });

  it("switches pots via the segmented control and syncs ?spot=", () => {
    render(<FlopsIndexPage locale="en" data={FLOP_DATA} />);
    const threeBetTab = screen.getByRole("tab", { name: "BB 3-bet vs BTN" });
    fireEvent.click(threeBetTab);
    expect(threeBetTab).toHaveAttribute("aria-selected", "true");
    expect(window.location.search).toBe("?spot=bb-3bet-vs-btn");
  });
});
