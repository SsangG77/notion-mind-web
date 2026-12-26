import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import GraphView from "@/features/graph/components/GraphViewClient";
import PolicyNotice from "@/features/graph/components/PolicyNotice";
import AdBanner from "@/components/AdBanner";
import { hasAdSlot } from "@/components/adsense";
import { currentPlan } from "@/lib/plan.server";
import { langHref } from "@/lib/i18n";
import { currentLang } from "@/lib/lang.server";
import { currentUserId, sessionState } from "@/lib/session.server";
import { getInviteState, inviteCode } from "@/lib/invite";
import { policyPending } from "@/lib/policy";

export default async function GraphPage({
  searchParams,
}: {
  searchParams: Promise<{ dev?: string | string[] }>;
}) {
  const jar = await cookies();
  const session = await sessionState();
  if (session === "anonymous") redirect(langHref(await currentLang(), "/"));
  if (session === "no_connection") redirect("/api/auth/login");
  const workspace = jar.get("nm_workspace")?.value;
  const { plan, unlocked, promoUntil } = await currentPlan((await searchParams).dev);
  const userId = await currentUserId();
  // Pro 는 상한이 없어 초대로 얻을 것이 없다. 초대 기록은 새 처리방침이 적용된 뒤부터 남긴다
  const canInvite = userId && plan === "free" && !policyPending();
  const invite = canInvite ? { code: inviteCode(userId), ...(await getInviteState(userId)) } : undefined;

  // 캔버스 앱 관례대로 전용 헤더 줄 없음 — 앱 이름은 좌상단 로고 박스(= 설정 버튼)가 맡음
  // 하단 광고 띠가 실제로 그려질 때만 패널이 그 높이를 비운다 — 승인 전에는 띠가 없으므로 0.
  // 이 값을 안 맞추면 패널 아래끝이 줌 컨트롤보다 띠 높이만큼 위에서 끝난다
  const adBar = plan === "free" && hasAdSlot("page");
  return (
    <div
      className={`flex h-screen flex-col bg-white nm-dotgrid dark:bg-[#191919] ${
        adBar ? "[--nm-adbar:60px]" : "[--nm-adbar:0px]"
      }`}
    >
      <PolicyNotice />
      <main className="min-h-0 flex-1">
        {/* 요금제가 바뀌면 그래프를 새로 연다 — 이어서 쓰면 저장해 둔 핀과 숨김이 안 붙고 다음 저장 때 지워진다 */}
        <GraphView
          key={plan}
          workspace={workspace}
          plan={plan}
          unlocked={unlocked}
          promoUntil={promoUntil}
          invite={invite}
        />
      </main>
      {adBar && <AdBanner />}
    </div>
  );
}
