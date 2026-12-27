"use client";

import { useT } from "@/features/i18n/LangProvider";

/** 그래프를 못 그릴 때 그 자리에만 뜨는 안내 — 화면의 나머지(로그인, 소개 글)는 그대로 쓸 수 있다 */
export default function GraphUnavailable() {
  const t = useT();
  return (
    <div
      data-testid="graph_unavailable"
      role="status"
      className="flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center"
    >
      <p className="text-sm font-semibold text-[#37352F] dark:text-[#EDEDEC]">{t.graphUnavailable}</p>
      <p className="text-xs text-[#5F5E5A] dark:text-[#B8B7B2]">{t.graphUnavailableHint}</p>
    </div>
  );
}
