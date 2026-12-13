import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { LocaleProvider } from "@/lib/i18n/locale";
import { FLOP_DATA } from "@/lib/seo/flopData";
import { allFlopPages, FLOP_BOARDS, flopPath } from "@/lib/seo/flopPages";
import { FlopSpotPage } from "./FlopSpotPage";

const page = allFlopPages(FLOP_DATA).find((p) => p.board.slug === "k72-rainbow" && p.spot.slug === "btn-vs-bb")!;
const data = FLOP_DATA.spots[page.spot.slug][page.board.slug];

describe("FlopSpotPage", () => {
  it("renders visual board cards and bar breakdowns before the collapsible summary while keeping SEO content and links", () => {
    const html = renderToString(<FlopSpotPage locale="en" page={page} data={data} all={FLOP_DATA} />);
    expect(html).toMatch(/<h1[^>]*>K72 rainbow flop \(Ks 7d 2c\): BTN vs BB single-raised pot<\/h1>/);
    expect(html).toContain('data-card="Ks"');
    expect(html).toContain('data-card="7d"');
    expect(html).toContain('data-card="2c"');
    expect(html).toContain("On Ks 7d 2c the BB is first to act.");
    expect(html).toContain("Who the flop favours");
    expect(html).toContain('href="/flops"');
    expect(html).toContain('href="/flops/cash-6max/bb-3bet-vs-btn/k72-rainbow"');
    expect(html).toContain('href="/ranges/cash-6max/100bb/btn-open"');
    // Visual charts sit ahead of the summary prose.
    expect(html.indexOf("Who the flop favours")).toBeLessThan(html.indexOf("On Ks 7d 2c the BB is first to act."));
    // All other boards remain linked.
    for (const board of FLOP_BOARDS.filter((b) => b.slug !== page.board.slug)) {
      expect(html).toContain(`href="${flopPath({ spot: page.spot, board })}"`);
    }
  });

  it("renders Korean copy and /ko links on the server", () => {
    const html = renderToString(
      <LocaleProvider locale="ko">
        <FlopSpotPage locale="ko" page={page} data={data} all={FLOP_DATA} />
      </LocaleProvider>,
    );
    expect(html).toMatch(/<h1[^>]*>K72 레인보우 플랍\(Ks 7d 2c\): BTN vs BB 싱글 레이즈 팟<\/h1>/);
    expect(html).toContain('href="/ko/flops"');
    expect(html).toContain('href="/ko/ranges/cash-6max/100bb/btn-open"');
    expect(html).toContain("먼저 행동하는 자리는 BB입니다");
  });
});
