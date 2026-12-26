"use client";

import { BLOCK_PRESS } from "@/components/blockStyle";
import { useLang, useT } from "@/features/i18n/LangProvider";
import { formatDay } from "@/lib/i18n";
import { useRedeem } from "../hooks/useRedeem";

// 코드와 기간은 scripts/pro-trial.sql 의 쿠폰 한 줄이 정한다. 한 번만 되는 것도 이벤트 코드와 같은 표가 막는다
const TRIAL_CODE = "TRIAL3";

/** 3일 무료 체험 — 눌러야 시작한다. 가입하자마자 시작하면 써 보기도 전에 기간이 지나간다 */
export default function TrialButton() {
  const t = useT();
  const lang = useLang();
  const { busy, done, error, redeem } = useRedeem();
  if (done) {
    return <p className="mt-5 text-xs font-semibold text-[#2383E2]">{t.redeemOk(formatDay(done, lang))}</p>;
  }
  return (
    <div className="mt-5">
      <button
        data-testid="trial_button"
        disabled={busy}
        onClick={() => void redeem(TRIAL_CODE)}
        className={`${BLOCK_PRESS} w-full rounded-[8px] border-[1.5px] border-[#2E2C27] bg-[#F4F3EF] py-2 text-sm font-semibold shadow-[2px_2px_0_#2E2C27] disabled:opacity-50 dark:border-black dark:bg-[#35342F] dark:shadow-[2px_2px_0_#000]`}
      >
        {busy ? t.redeemApplying : t.trialStart}
      </button>
      <p className="mt-1.5 text-center text-[10px] text-[#91908C]" data-testid="trial_note">
        {error === "already_joined"
          ? t.trialUsed
          : error === "no_login"
            ? t.redeemNoLogin
            : error
              ? t.redeemError
              : t.trialHint}
      </p>
    </div>
  );
}
