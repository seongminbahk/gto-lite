import { describe, expect, it } from "vitest";
import { organizationJsonLd, serializeJsonLd, softwareApplicationJsonLd, websiteJsonLd } from "./jsonLd";

describe("softwareApplicationJsonLd", () => {
  it("serializes to valid JSON describing a free web app in two languages", () => {
    const parsed = JSON.parse(serializeJsonLd(softwareApplicationJsonLd()));
    expect(parsed).toMatchObject({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "GTOLite",
      applicationCategory: "GameApplication",
      operatingSystem: "Web browser",
      inLanguage: ["en", "ko"],
      offers: { "@type": "Offer", price: "0" },
    });
    expect(parsed.url).toMatch(/^https?:\/\//);
  });

  it("names the site for search results, at the home page's address", () => {
    const site = websiteJsonLd();
    expect(site).toMatchObject({ "@type": "WebSite", name: "GTOLite" });
    expect(site.url).toMatch(/^https?:\/\/[^/]+\/$/);
  });

  it("keeps the old spellings as alternate names, so the rename doesn't lose search history", () => {
    expect(websiteJsonLd().alternateName).toEqual(expect.arrayContaining(["gtoLite", "gtolite", "GTO Lite"]));
  });

  it("describes the brand as one organization that the site and the app point to", () => {
    const org = organizationJsonLd();
    expect(org).toMatchObject({ "@type": "Organization", name: "GTOLite" });
    expect(org.alternateName).toEqual(expect.arrayContaining(["gtolite", "GTO Lite"]));
    expect(org.logo).toMatch(/\/icon\.png$/);
    expect(org.sameAs).toEqual([expect.stringMatching(/^https:\/\/github\.com\//)]);
    expect(websiteJsonLd().publisher).toEqual({ "@id": org["@id"] });
    expect(softwareApplicationJsonLd().publisher).toEqual({ "@id": org["@id"] });
  });

  it("escapes < so a string can't close the script tag", () => {
    const out = serializeJsonLd({ note: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out).note).toBe("</script><script>alert(1)</script>");
  });
});
