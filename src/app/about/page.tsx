import type { Metadata } from "next";
import DocLayout from "@/components/DocLayout";
import { currentLang } from "@/lib/lang.server";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import Ko from "@/content/docs/about.ko.mdx";
import En from "@/content/docs/about.en.mdx";

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta(await currentLang(), "/about");
}

/** 소개 — 누가 왜 만드는지. 운영 정보 화면이라 광고를 두지 않는다 */
export default async function Page() {
  const lang = await currentLang();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(lang, "/about")) }}
      />
      <DocLayout lang={lang} page="about">
        {lang === "en" ? <En /> : <Ko />}
      </DocLayout>
    </>
  );
}
