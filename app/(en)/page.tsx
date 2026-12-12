import type { Metadata } from "next";
import { HomeIntro } from "@/components/HomeIntro";
import { SolverHome } from "@/components/SolverHome";
import { homeMetadata } from "@/lib/seo/metadata";
import { solveDefaultSpot } from "@/lib/solveEngine/defaultSpot";

export const metadata: Metadata = homeMetadata("en");

export default function Home() {
  return (
    <>
      <SolverHome defaultResponse={solveDefaultSpot()} />
      <HomeIntro locale="en" />
    </>
  );
}
