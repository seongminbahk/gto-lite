import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { LocaleProvider } from "@/lib/i18n/locale";
import { siteCopy } from "@/lib/seo/siteCopy";
import Home, { metadata } from "./page";
import KoreanHome, { metadata as koMetadata } from "../(ko)/ko/page";

describe("home page on the server", () => {
  it("puts the opening range chart and intro in the HTML, with no quick-start box", () => {
    const html = renderToString(<Home />);
    expect(html).toMatch(/<h1[^>]*>GTOLite: free GTO poker solver for preflop ranges, ICM and postflop<\/h1>/);
    expect(siteCopy("en").title).toMatch(/^GTOLite — /);
    expect(siteCopy("ko").title).toMatch(/^GTOLite — /);
    expect(html).toContain("push/fold Nash ranges");
    expect(html).toContain('href="/about"');
    expect(html).toContain('href="/flops"');
    expect(html).toContain('href="/learn"');
    expect(html).toContain(">BTN open, 100bb cash</a>");
    expect(html).not.toContain("Free GTO solver");
    expect(html).not.toContain("f=cash-6&amp;p=fffrfc&amp;b=Ks7d2c");
    expect(html).toContain("AA");
    expect(html).toContain("UTG");
    expect(html).not.toContain("Loading…");
    expect(html.indexOf("<header")).toBeLessThan(html.indexOf("<h1"));
  });

  it("renders /ko in Korean on the server, linking within /ko", () => {
    const html = renderToString(
      <LocaleProvider locale="ko">
        <KoreanHome />
      </LocaleProvider>,
    );
    expect(html).toMatch(/<h1[^>]*>GTOLite: [^<]*무료 GTO 포커 솔버/);
    expect(html).toContain('href="/ko/about"');
    expect(html).toContain('href="/ko/flops"');
    expect(html).toContain('href="/ko/learn"');
    expect(html).toContain(">100bb 캐시 BTN 오픈</a>");
    expect(html).not.toContain("무료 GTO 솔버");
    expect(html).not.toContain('href="/ko?f=cash-6&amp;p=fffrfc&amp;b=Ks7d2c"');
    expect(html).toContain("AA");
    expect(html).not.toContain("불러오는 중…");
  });

  it("names its twin in the other language", () => {
    expect(metadata.alternates).toEqual({ canonical: "/", languages: { en: "/", ko: "/ko", "x-default": "/" } });
    expect(koMetadata.alternates).toEqual({ canonical: "/ko", languages: { en: "/", ko: "/ko", "x-default": "/" } });
    expect(String(koMetadata.description)).toContain("무료 GTO 포커 솔버");
  });
});
