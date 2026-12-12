import { describe, expect, it } from "vitest";
import { CANONICAL_ORIGIN, LEGACY_HOSTS, legacyHostRedirects } from "./siteHosts";

describe("legacyHostRedirects", () => {
  it("sends every old host to the same path on the canonical origin, permanently", () => {
    const redirects = legacyHostRedirects();
    expect(redirects).toHaveLength(LEGACY_HOSTS.length);
    for (const r of redirects) {
      expect(r).toMatchObject({ source: "/:path*", destination: `${CANONICAL_ORIGIN}/:path*`, permanent: true });
      expect(r.has[0].type).toBe("host");
    }
  });

  it("never redirects the canonical host to itself", () => {
    expect(LEGACY_HOSTS).not.toContain(new URL(CANONICAL_ORIGIN).host);
  });
});
