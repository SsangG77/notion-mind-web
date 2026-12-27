import type { MDXContent } from "mdx/types";
import Image from "next/image";
import Link from "next/link";
import AdBanner from "@/components/AdBanner";
import CtaBlock from "@/components/CtaBlock";
import DocLayout from "@/components/DocLayout";
import RelatedPosts from "@/components/RelatedPosts";
import BacklinkTrail from "@/components/figures/BacklinkTrail";
import HabitMindMap from "@/components/figures/HabitMindMap";
import ParaSchema from "@/components/figures/ParaSchema";
import ReadingListLinks from "@/components/figures/ReadingListLinks";
import { DICT, langHref, type Lang } from "@/lib/i18n";
import { currentLang } from "@/lib/lang.server";
import { currentPlan } from "@/lib/plan.server";
import { AUTHOR, blogPostingJsonLd, breadcrumbJsonLd, postDates, type PostPath } from "@/lib/seo";

/** 제목 아래 한 줄 — 글쓴이(소개 페이지로 연결), 공개일, 수정일 */
function Byline({ lang, path }: { lang: Lang; path: PostPath }) {
  const { published, updated } = postDates(lang, path);
  return (
    <p className="mt-0 text-xs text-[#91908C]" data-testid="post_byline">
      <Link href={langHref(lang, "/about")} className="text-[#91908C] underline">
        {DICT[lang].postMeta(AUTHOR[lang], published, updated)}
      </Link>
    </p>
  );
}

/**
 * 글 화면 한 벌 — 글마다 다른 것은 주소와 두 언어의 원고뿐이다.
 * MDX 는 언어를 모르므로 본문에서 쓰는 그림과 유도 블록에 여기서 언어를 묶어 넘긴다.
 */
export default async function BlogArticle({
  path,
  en: En,
  ko: Ko,
}: {
  path: PostPath;
  en: MDXContent;
  ko: MDXContent;
}) {
  const lang = await currentLang();
  const { plan } = await currentPlan();
  const components = {
    h1: (p: { children?: React.ReactNode }) => (
      <>
        <h1 className="mb-1">{p.children}</h1>
        <Byline lang={lang} path={path} />
      </>
    ),
    Cta: (p: { to: "demo" | "login" }) => <CtaBlock lang={lang} to={p.to} />,
    HabitMindMap: () => <HabitMindMap lang={lang} />,
    BacklinkTrail: () => <BacklinkTrail lang={lang} />,
    ParaSchema: () => <ParaSchema lang={lang} />,
    ReadingListLinks: () => <ReadingListLinks lang={lang} />,
    // 본문 이미지는 next/image 로 바꿔 끼운다 — 크기를 박지 않으면 로딩 중 글이 밀린다(CLS)
    img: (p: { src: string; alt?: string; width?: string; height?: string }) => (
      <Image
        src={p.src}
        alt={p.alt ?? ""}
        width={Number(p.width ?? 992)}
        height={Number(p.height ?? 520)}
        sizes="(max-width: 760px) 100vw, 680px"
        className="h-auto w-full rounded-[8px] border border-[#E9E9E7] dark:border-[#2F2F2F]"
      />
    ),
  };
  return (
    <>
      {[breadcrumbJsonLd(lang, path), blogPostingJsonLd(lang, path)].map((data) => (
        <script
          key={data["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
      ))}
      <DocLayout lang={lang} page="blog" path={path} ad={plan === "free" ? <AdBanner /> : null}>
        {lang === "en" ? <En components={components} /> : <Ko components={components} />}
        <RelatedPosts lang={lang} current={path} />
      </DocLayout>
    </>
  );
}
