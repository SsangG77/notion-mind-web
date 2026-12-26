import ArticleShell from "@/components/ArticleShell";
import CookieSettingsLink from "./CookieSettingsLink";
import Link from "next/link";
import { DICT, formatDay, langHref, type Lang } from "@/lib/i18n";
import { POLICY_EFFECTIVE, policyPending } from "@/lib/policy";
import LangToggle from "@/features/i18n/LangToggle";

type Page = "privacy" | "terms" | "refund";

const NAV: Record<Lang, { privacy: string; terms: string; refund: string; cookies: string }> = {
  ko: {
    privacy: "개인정보 처리방침", // i18n-allow: 한국어판 문서의 자체 라벨
    terms: "이용약관", // i18n-allow: 한국어판 문서의 자체 라벨
    refund: "환불정책", // i18n-allow: 한국어판 문서의 자체 라벨
    cookies: "쿠키 설정", // i18n-allow: 한국어판 문서의 자체 라벨
  },
  en: {
    privacy: "Privacy Notice",
    terms: "Terms of Service",
    refund: "Refund Policy",
    cookies: "Cookie settings",
  },
};

/** 법률 문서 — 공통 틀(ArticleShell) + 문서 간 이동, 언어 전환, 쿠키 설정 */
export default function LegalLayout({
  lang,
  page,
  next = false,
  children,
}: {
  lang: Lang;
  page: Page;
  /** 아직 적용 전인 판을 미리 보는 중 */
  next?: boolean;
  children: React.ReactNode;
}) {
  const t = NAV[lang];
  const href = (p: Page) => langHref(lang, `/${p}`);
  const day = formatDay(POLICY_EFFECTIVE, lang);
  return (
    <ArticleShell
      lang={lang}
      langToggle={<LangToggle lang={lang} path={`/${page}`} />}
      nav={[
        { href: href("privacy"), label: t.privacy, active: page === "privacy" },
        { href: href("terms"), label: t.terms, active: page === "terms" },
        { href: href("refund"), label: t.refund, active: page === "refund" },
      ]}
      footer={<CookieSettingsLink label={t.cookies} />}
    >
      {page !== "refund" && policyPending() && (
        <p className="rounded-[8px] border border-[#2383E2] px-3 py-2" data-testid="policy_change">
          {next ? DICT[lang].policyNextNote(day) : DICT[lang].policyCurrentNote(day)}{" "}
          <Link href={next ? href(page) : `${href(page)}?v=next`}>
            {next ? DICT[lang].policySeeCurrent : DICT[lang].policySeeNext}
          </Link>
        </p>
      )}
      {children}
    </ArticleShell>
  );
}
