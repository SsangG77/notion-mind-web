"use client";

import Link from "next/link";
import { BLOCK, BLOCK_PRESS } from "@/components/blockStyle";
import type { Plan } from "@/lib/billing";
import { useLang, useT } from "@/features/i18n/LangProvider";
import { langHref } from "@/lib/i18n";

/**
 * 연결된 페이지 수 — 우상단. Free 는 개수와 무관하게 "Pro로 전체 보기"를 항상 보여 전환을 유도하고,
 * 누르면 요금제 화면으로 간다. Pro 는 게이지 없이 개수만.
 */
export default function PageCountChip({
  nodeCount,
  truncated,
  plan,
  freeLimit,
}: {
  nodeCount: number;
  truncated: boolean;
  plan: Plan;
  /** 초대로 오른 것까지 더한 Free 상한 */
  freeLimit: number;
}) {
  const t = useT();
  const lang = useLang();
  if (nodeCount === 0) return null;
  const over = truncated || nodeCount >= freeLimit * 0.8;
  const pro = plan === "pro";

  return (
    <Link
      data-testid="page_count_chip"
      href={langHref(lang, "/pricing")}
      className={`${BLOCK} ${BLOCK_PRESS} absolute right-3 top-[56px] z-10 flex h-9 w-[276px] max-w-[calc(100%_-_24px)] sm:top-3 items-center gap-2.5 px-3`}
      title={t.viewPlans}
    >
      <span className="flex min-w-0 flex-1 flex-col justify-center gap-[5px] leading-none">
        <span className="text-[11px]">
          <b>{nodeCount.toLocaleString()}</b>
          <span className="text-[#91908C]">
            {pro ? t.pageCountPages : t.pageCountSuffix(freeLimit.toLocaleString())}
          </span>
        </span>
        {!pro && (
          <span className="block h-1 w-full overflow-hidden rounded-full bg-[#E9E9E7] dark:bg-black">
            <span
              className={`block h-full rounded-full ${over ? "bg-[#D44C47]" : "bg-[#2383E2]"}`}
              style={{ width: `${Math.min(100, (nodeCount / freeLimit) * 100)}%` }}
            />
          </span>
        )}
      </span>
      {/* Free 는 개수와 무관하게 항상 노출 — 상한 체감 전에도 Pro 를 보게 */}
      {pro ? (
        <span data-testid="page_count_unlimited" className="shrink-0 text-[10px] font-bold text-[#2383E2]">
          {t.unlimited}
        </span>
      ) : (
        <span className="shrink-0 text-[10px] font-bold text-[#2383E2]">{t.seeAllWithPro}</span>
      )}
    </Link>
  );
}
