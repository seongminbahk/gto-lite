import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { LocaleProvider } from "@/lib/i18n/locale";
import { inSection, SiteNav } from "./SiteNav";

const pathname = vi.hoisted(() => ({ current: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

describe("inSection", () => {
  it("matches a section's index and the pages under it, in either language", () => {
    expect(inSection("/ranges", "/ranges")).toBe(true);
    expect(inSection("/ranges/mtt/20bb/btn-open", "/ranges")).toBe(true);
    expect(inSection("/ko/flops/cash-6max/btn-vs-bb/k72-rainbow", "/flops")).toBe(true);
    expect(inSection("/", "/ranges")).toBe(false);
    expect(inSection("/rangesx", "/ranges")).toBe(false);
  });
});

describe("SiteNav", () => {
  it("links the three reading sections in English", () => {
    pathname.current = "/";
    render(<SiteNav />);
    expect(screen.getByRole("link", { name: "Ranges" })).toHaveAttribute("href", "/ranges");
    expect(screen.getByRole("link", { name: "Flops" })).toHaveAttribute("href", "/flops");
    expect(screen.getByRole("link", { name: "Concepts" })).toHaveAttribute("href", "/learn");
    expect(screen.getByRole("link", { name: "Ranges" })).not.toHaveAttribute("aria-current");
  });

  it("stays under /ko in Korean and marks the section the page is in", () => {
    pathname.current = "/ko/flops/cash-6max/btn-vs-bb/k72-rainbow";
    render(
      <LocaleProvider locale="ko">
        <SiteNav />
      </LocaleProvider>,
    );
    expect(screen.getByRole("link", { name: "레인지" })).toHaveAttribute("href", "/ko/ranges");
    expect(screen.getByRole("link", { name: "플랍 전략" })).toHaveAttribute("href", "/ko/flops");
    expect(screen.getByRole("link", { name: "플랍 전략" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "개념" })).toHaveAttribute("href", "/ko/learn");
  });
});
