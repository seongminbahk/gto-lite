/** The address the site lives at; every other production host redirects here. */
export const CANONICAL_ORIGIN = "https://gtolite.com";

/** Hosts that used to serve the site, or alias it: their visitors and links go to the canonical origin, path kept. */
export const LEGACY_HOSTS = ["www.gtolite.com", "gto-lite-beryl.vercel.app", "gto-lite-sungmin4.vercel.app"];

/** next.config redirects: one permanent redirect per legacy host. */
export function legacyHostRedirects() {
  return LEGACY_HOSTS.map((host) => ({
    source: "/:path*",
    has: [{ type: "host" as const, value: host }],
    destination: `${CANONICAL_ORIGIN}/:path*`,
    permanent: true,
  }));
}
