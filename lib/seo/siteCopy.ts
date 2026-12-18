import type { Locale } from "@/lib/i18n/messages";
import { SITE_NAME } from "@/lib/siteUrl";

export interface SiteCopy {
  /** The home page's title in search results and tabs. */
  title: string;
  description: string;
  /** The home page's heading and the lines under it, rendered on the server below the solver. */
  heading: string;
  intro: string[];
  aboutLink: string;
  flopsLink: string;
  learnLink: string;
  /** Over the links to the most studied spots. */
  popularHeading: string;
}

const en: SiteCopy = {
  title: `${SITE_NAME} — Free GTO Poker Solver: Preflop Ranges, ICM & Postflop`,
  description:
    "Free GTO poker solver: tournament and cash preflop ranges with ICM and rake, push/fold charts, and a postflop solver that runs in your browser. No sign-up.",
  heading: `${SITE_NAME}: free GTO poker solver for preflop ranges, ICM and postflop`,
  intro: [
    "GTOLite shows preflop ranges for every seat in tournaments (8-handed, with ICM stages from the bubble to the final table) and 6-max or 8-max cash games with rake, from 2 to 100 big blinds. Short stacks get exact push/fold Nash ranges.",
    "When two players reach the flop, a CFR solver compiled to WebAssembly solves the spot on your own device, then follows the hand through the turn and river. It is free and needs no account.",
  ],
  aboutLink: "How the ranges and the solver work",
  flopsLink: "Flop strategy by board",
  learnLink: "Poker concepts, explained",
  popularHeading: "Popular spots",
};

const ko: SiteCopy = {
  title: `${SITE_NAME} — 무료 GTO 포커 솔버: 프리플랍 레인지, ICM, 포스트플랍`,
  description:
    "무료 GTO 포커 솔버. ICM과 레이크를 반영한 토너먼트·캐시 프리플랍 레인지, 푸시/폴드 차트, 브라우저에서 돌아가는 포스트플랍 솔버. 가입 없이 바로 씁니다.",
  heading: `${SITE_NAME}: 프리플랍 레인지, ICM, 포스트플랍을 푸는 무료 GTO 포커 솔버`,
  intro: [
    "GTOLite는 토너먼트(8인, 버블부터 파이널 테이블까지 ICM 단계)와 레이크가 있는 6맥스·8맥스 캐시 게임에서 2~100빅블라인드까지 모든 자리의 프리플랍 레인지를 보여줍니다. 짧은 스택에서는 정확히 푼 푸시/폴드 내시 레인지를 씁니다.",
    "두 명이 플랍에 가면 WebAssembly로 컴파일한 CFR 솔버가 내 기기에서 스팟을 풀고, 턴과 리버까지 이어서 풉니다. 무료이고 계정이 필요 없습니다.",
  ],
  aboutLink: "레인지와 솔버가 어떻게 만들어지는지 보기",
  flopsLink: "보드별 플랍 전략",
  learnLink: "포커 개념 설명",
  popularHeading: "많이 찾는 스팟",
};

const COPY: Record<Locale, SiteCopy> = { en, ko };

export function siteCopy(locale: Locale): SiteCopy {
  return COPY[locale];
}
