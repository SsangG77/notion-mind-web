import ArticleShell from "@/components/ArticleShell";
import { DICT, langHref, type Lang } from "@/lib/i18n";
import { publicNav } from "@/lib/publicNav";
import LangToggle from "@/features/i18n/LangToggle";

/** 공개 문서(가이드, FAQ, 소개, 글) — 주소의 언어를 따른다. 메뉴는 모든 공개 화면이 같다 */
export default function DocLayout({
  lang,
  page,
  path = `/${page}`,
  children,
  ad,
}: {
  lang: Lang;
  page: "guide" | "faq" | "about" | "blog" | "blogIndex";
  /** 언어 전환이 가리킬 주소 — 블로그 글은 이름이 각각이라 직접 넘긴다 */
  path?: string;
  children: React.ReactNode;
  /** Free 에게 보여줄 하단 광고 — 로그인 전 방문자도 포함 */
  ad?: React.ReactNode;
}) {
  const t = DICT[lang];
  // 글(`/blog/...`)에서도 목록 메뉴가 켜져 있게 한다 — 지금 어디에 있는지 보여 준다
  const here = page === "blog" || page === "blogIndex" ? "/blog" : `/${page}`;
  return (
    <ArticleShell
      lang={lang}
      langToggle={<LangToggle lang={lang} path={path} />}
      nav={[
        { href: `${langHref(lang, "/")}#demo`, label: t.demo },
        ...publicNav(lang).map((n) => ({ href: n.href, label: n.label, active: n.path === here })),
      ]}
      trailing={{ href: "/api/auth/google", label: t.continueWithGoogle }}
    >
      {children}
      {ad}
    </ArticleShell>
  );
}
