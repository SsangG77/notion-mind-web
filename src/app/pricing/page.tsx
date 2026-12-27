import { Suspense } from "react";
import { cookies } from "next/headers";
import PricingView from "@/features/billing/components/PricingView";
import PricingDetails from "@/features/billing/components/PricingDetails";
import AdBanner from "@/components/AdBanner";
import SiteFooter from "@/components/SiteFooter";
import { currentPlan } from "@/lib/plan.server";
import { currentUserId, sessionState } from "@/lib/session.server";
import { currentLang } from "@/lib/lang.server";
import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta(await currentLang(), "/pricing");
}

// 화면 5. 요금제 — Free/Pro 카드. 로그인 상태면 체크아웃 가능, 아니면 로그인 유도
export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ dev?: string | string[] }>;
}) {
  const jar = await cookies();
  const workspaceId = jar.get("nm_ws")?.value;
  // 탈퇴한 계정의 쿠키로 결제하면 돈은 나가고 Pro 는 안 붙는다. 없는 계정은 로그인 전으로 본다
  const userId = (await sessionState()) === "anonymous" ? undefined : ((await currentUserId()) ?? undefined);
  const lang = await currentLang();
  const { plan, promoUntil } = await currentPlan((await searchParams).dev);
  return (
    <div className="flex min-h-screen flex-col bg-white nm-dotgrid text-[#37352F] dark:bg-[#191919] dark:text-[#EDEDEC]">
      <main className="flex-1">
        <Suspense>
          <PricingView plan={plan} userId={userId} workspaceId={workspaceId} promoUntil={promoUntil} />
        </Suspense>
        <PricingDetails lang={lang} />
      </main>
      <footer className="mx-auto w-full max-w-3xl px-6 pb-8">
        <SiteFooter lang={lang} />
      </footer>
      {plan === "free" && <AdBanner />}
    </div>
  );
}
