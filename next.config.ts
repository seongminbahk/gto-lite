import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";
import { legacyHostRedirects } from "./lib/siteHosts";

const nextConfig: NextConfig = {
  // English and Korean pages each have their own root layout (app/(en), app/(ko)/ko),
  // so an unmatched address gets app/global-not-found.tsx, which brings its own document.
  experimental: { globalNotFound: true },
  // The old vercel.app addresses and www move to gtolite.com, so search engines
  // carry their standing over and shared links keep working.
  redirects() {
    return Promise.resolve(legacyHostRedirects());
  },
  // Cross-origin isolation unlocks SharedArrayBuffer, which the postflop solver
  // needs to run its threaded WASM build (lib/postflopSolver/wasm/loadWeb.ts);
  // without it, solves fall back to one thread. Every resource the page
  // loads must then be same-origin or opt in via CORP — true today: fonts are
  // self-hosted by next/font and nothing else is loaded cross-origin.
  headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Nothing embeds the site, so no other page can frame it.
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

// withBotId proxies BotID's challenge scripts through this origin, so they stay same-origin under COEP.
export default withBotId(nextConfig);
