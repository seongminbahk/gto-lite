import { describe, expect, it } from "vitest";
import { defaultFastFlop } from "./fastFlopPreference";

describe("defaultFastFlop", () => {
  it("starts a touch screen on the quick lookahead, even one reporting many cores", () => {
    expect(defaultFastFlop(8, true)).toBe(true);
    expect(defaultFastFlop(2, true)).toBe(true);
  });

  it("starts a mouse-driven machine on the full lookahead unless it has few cores", () => {
    expect(defaultFastFlop(10, false)).toBe(false);
    expect(defaultFastFlop(4, false)).toBe(true);
  });
});
