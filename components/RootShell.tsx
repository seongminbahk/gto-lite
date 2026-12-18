import type { ReactNode } from "react";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import type { Locale } from "@/lib/i18n/messages";
import { organizationJsonLd, serializeJsonLd, softwareApplicationJsonLd, websiteJsonLd } from "@/lib/seo/jsonLd";
import "@/app/globals.css";

// Pretendard covers Korean and Latin in one face, so both languages read the same.
const pretendard = localFont({
  src: "../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** The document both root layouts (English at /, Korean at /ko) share; only its language differs. */
export function RootShell({ lang, children }: { lang: Locale; children: ReactNode }) {
  return (
    <html lang={lang} className={`${pretendard.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(softwareApplicationJsonLd()) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteJsonLd()) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd()) }} />
        {children}
        {/* Cookieless page counts, loaded from this origin so the COEP header in next.config.ts lets it through. */}
        <Analytics />
      </body>
    </html>
  );
}
