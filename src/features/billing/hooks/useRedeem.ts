"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type RedeemReason = "invalid" | "closed" | "already_joined" | "already_pro" | "no_login" | "error";

/** 코드로 Pro 기간 받기 — 성공하면 서버 판정이 바뀌므로 화면을 다시 받아온다 */
export function useRedeem() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<RedeemReason | null>(null);

  const redeem = async (code: string) => {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/billing/redeem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const body = (await r.json().catch(() => null)) as
        | { ok: true; until: string }
        | { ok: false; reason: RedeemReason }
        | null;
      if (body?.ok) {
        setDone(body.until);
        router.refresh();
      } else {
        setError(body?.reason ?? "error");
      }
    } catch {
      setError("error");
    } finally {
      setBusy(false);
    }
  };

  return { busy, done, error, redeem };
}
