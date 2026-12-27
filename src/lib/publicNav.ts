import { DICT, langHref, type Lang } from "./i18n";
import type { PublicPath } from "./seo";

export interface NavItem {
  path: PublicPath;
  href: string;
  label: string;
}

/**
 * 공개 페이지가 함께 쓰는 메뉴 — 홈 상단, 문서와 글 상단, 푸터가 같은 목록을 쓴다.
 * 구글은 광고 심사에서 찾기 쉬운 메뉴를 요구한다(adsense/answer/7299563).
 */
export function publicNav(lang: Lang): NavItem[] {
  const t = DICT[lang];
  return (
    [
      ["/guide", t.guide],
      ["/blog", t.blogNav],
      ["/faq", t.faq],
      ["/pricing", t.pricingTitle],
      ["/about", t.aboutNav],
    ] as const
  ).map(([path, label]) => ({ path, label, href: langHref(lang, path) }));
}
