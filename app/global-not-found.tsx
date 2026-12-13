import type { Metadata, Viewport } from "next";
import { NotFoundNotice } from "@/components/NotFoundNotice";
import { RootShell } from "@/components/RootShell";
import { VIEWPORT } from "@/lib/seo/viewport";
import { SITE_NAME } from "@/lib/siteUrl";

// With a root layout per language there is no single layout for an unmatched address, so this page brings its own document.
export const metadata: Metadata = { title: `Page not found · ${SITE_NAME}`, robots: { index: false } };
export const viewport: Viewport = VIEWPORT;

export default function GlobalNotFound() {
  return (
    <RootShell lang="en">
      <NotFoundNotice />
    </RootShell>
  );
}
