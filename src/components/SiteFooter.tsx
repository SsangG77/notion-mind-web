import Link from "next/link";
import { DICT, langHref, legalPath, type Lang } from "@/lib/i18n";
import { publicNav } from "@/lib/publicNav";

/** 모든 공개 페이지의 푸터 메뉴 — 결제사와 광고 심사가 약관, 처리방침, 연락처를 어느 화면에서든 찾게 한다 */
export default function SiteFooter({ lang, className = "" }: { lang: Lang; className?: string }) {
  const t = DICT[lang];
  const links = [
    { href: `${langHref(lang, "/")}#demo`, label: t.demo },
    ...publicNav(lang),
    { href: legalPath(lang, "terms"), label: t.terms },
    { href: legalPath(lang, "privacy"), label: t.privacy },
    { href: legalPath(lang, "refund"), label: t.refund },
  ];
  return (
    <nav
      data-testid="site_footer"
      aria-label={t.footerLabel}
      className={`flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#91908C] ${className}`}
    >
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="hover:underline">
          {l.label}
        </Link>
      ))}
      <a href="mailto:sangjincha719@gmail.com" className="hover:underline">
        {t.contact} sangjincha719@gmail.com
      </a>
    </nav>
  );
}
