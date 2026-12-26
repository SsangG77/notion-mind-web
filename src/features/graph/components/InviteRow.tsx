"use client";

import { useState } from "react";
import { useLang, useT } from "@/features/i18n/LangProvider";
import { langHref } from "@/lib/i18n";
import { FREE_NODE_LIMIT, INVITE_BONUS, INVITE_MAX } from "@/lib/nodeLimit";

export interface InviteInfo {
  code: string;
  invited: number;
  limit: number;
}

/** 친구 초대 — 링크 복사 버튼과 지금까지 초대한 사람, 늘어난 노드 수 */
export default function InviteRow({ invite, className }: { invite: InviteInfo; className: string }) {
  const t = useT();
  const lang = useLang();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    const link = `${window.location.origin}${langHref(lang, "/invite")}?c=${invite.code}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t.inviteCopy, link); // 복사가 막힌 브라우저 — 직접 고르게 한다
    }
  };
  const bonus = invite.limit - FREE_NODE_LIMIT;
  return (
    <div className={className} data-testid="invite_row">
      <span className="min-w-0 pr-2">
        {t.inviteFriend}
        <span className="mt-0.5 block text-[10px] text-[#91908C]">
          {bonus > 0
            ? t.inviteProgress(Math.min(invite.invited, INVITE_MAX), INVITE_MAX, bonus.toLocaleString())
            : t.inviteHint(INVITE_BONUS)}
        </span>
      </span>
      <button
        data-testid="invite_copy_button"
        onClick={copy}
        className="shrink-0 rounded-md border border-[#E9E9E7] px-2.5 py-1 text-xs hover:bg-[#F4F3EF] dark:border-[#2F2F2F] dark:hover:bg-[#35342F]"
      >
        {copied ? t.inviteCopied : t.inviteCopy}
      </button>
    </div>
  );
}
