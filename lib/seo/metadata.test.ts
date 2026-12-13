import { afterEach, describe, expect, it, vi } from "vitest";
import { aboutMetadata, pageAlternates, rootMetadata } from "./metadata";

describe("page metadata", () => {
  it("each page's canonical is its own language's address, with both twins named", () => {
    expect(pageAlternates("ko", "/about")).toEqual({
      canonical: "/ko/about",
      languages: { en: "/about", ko: "/ko/about", "x-default": "/about" },
    });
  });

  it("the Korean About page uses the Korean text", () => {
    const ko = aboutMetadata("ko");
    expect(ko.title).toBe("소개");
    expect(String(ko.description)).toMatch(/무료/);
    expect(aboutMetadata("en").title).toBe("About");
  });
});

describe("search engine ownership tags", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("adds Naver's tag next to Google's when both are set", () => {
    vi.stubEnv("GOOGLE_SITE_VERIFICATION", "g-token");
    vi.stubEnv("NAVER_SITE_VERIFICATION", "n-token");
    expect(rootMetadata("ko").verification).toEqual({ google: "g-token", other: { "naver-site-verification": "n-token" } });
  });

  it("adds no tag when neither is set", () => {
    vi.stubEnv("GOOGLE_SITE_VERIFICATION", "");
    vi.stubEnv("NAVER_SITE_VERIFICATION", "");
    expect(rootMetadata("en").verification).toBeUndefined();
  });
});
