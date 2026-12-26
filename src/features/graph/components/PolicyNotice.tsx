"use client";

import { useState, useSyncExternalStore } from "react";
import { useLang, useT } from "@/features/i18n/LangProvider";
import { formatDay, legalPath } from "@/lib/i18n";
import { POLICY_EFFECTIVE, policyPending } from "@/lib/policy";

const SEEN_KEY = "nm_policy_seen";

function shouldShow(): boolean {
  if (!policyPending()) return false;
  try {
    return localStorage.getItem(SEEN_KEY) !== POLICY_EFFECTIVE;
  } catch {
    return true; // 저장소가 막힌 브라우저 — 매번 보여 준다
  }
}

/** 약관과 처리방침이 바뀌기 전 알림 — 적용일까지, 닫으면 이 브라우저에서는 다시 안 띄운다 */
export default function PolicyNotice() {
  const t = useT();
  const lang = useLang();
  // 서버는 이 브라우저가 이미 닫았는지 모른다 — 서버에서는 숨기고 브라우저에서 정한다
  const show = useSyncExternalStore(() => () => {}, shouldShow, () => false);
  const [closed, setClosed] = useState(false);
  if (!show || closed) return null;
  const close = () => {
    try {
      localStorage.setItem(SEEN_KEY, POLICY_EFFECTIVE);
    } catch {}
    setClosed(true);
  };
  return (
    <div
      role="status"
      data-testid="policy_notice"
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-[#E9E9E7] bg-[#F4F3EF] px-3 py-1.5 text-xs dark:border-[#2F2F2F] dark:bg-[#2B2A27]"
    >
      <span>{t.policyNotice(formatDay(POLICY_EFFECTIVE, lang))}</span>
      <a className="text-[#2383E2] underline" href={`${legalPath(lang, "terms")}?v=next`} target="_blank">
        {t.terms}
      </a>
      <a className="text-[#2383E2] underline" href={`${legalPath(lang, "privacy")}?v=next`} target="_blank">
        {t.privacy}
      </a>
      <button data-testid="policy_notice_close" className="font-semibold" onClick={close}>
        {t.close}
      </button>
    </div>
  );
}
