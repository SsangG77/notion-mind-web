import type { Metadata } from "next";
import LegalLayout from "@/components/legal/LegalLayout";
import { currentLang } from "@/lib/lang.server";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import Ko from "@/content/legal/privacy-policy.mdx";
import En from "@/content/legal/eu/privacy-notice.mdx";
import CurrentKo from "@/content/legal/current/privacy-policy.mdx";
import CurrentEn from "@/content/legal/current/eu/privacy-notice.mdx";
import { policyPending } from "@/lib/policy";

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta(await currentLang(), "/privacy");
}

export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string | string[] }> }) {
  const lang = await currentLang();
  // 적용일 전에는 지금 판을 보여 주고, 바뀔 판은 ?v=next 로 미리 보게 한다
  const next = (await searchParams).v === "next";
  const current = policyPending() && !next;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(lang, "/privacy")) }}
      />
      <LegalLayout lang={lang} page="privacy" next={next}>
        {current ? lang === "en" ? <CurrentEn /> : <CurrentKo /> : lang === "en" ? <En /> : <Ko />}
      </LegalLayout>
    </>
  );
}
