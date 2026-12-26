import { NextRequest, NextResponse } from "next/server";
import { INVITE_COOKIE, INVITE_MAX_AGE, sealInvite } from "@/lib/invite";
import { langHref } from "@/lib/i18n";
import { currentLang } from "@/lib/lang.server";
import { policyPending } from "@/lib/policy";

/** 초대 링크 도착점 — 아직 로그인 전이라 누가 초대했는지만 쿠키에 담고 첫 화면으로 보낸다 */
export async function GET(req: NextRequest) {
  const res = NextResponse.redirect(new URL(langHref(await currentLang(), "/"), req.nextUrl.origin));
  const sealed = policyPending() ? null : sealInvite((req.nextUrl.searchParams.get("c") ?? "").slice(0, 300));
  if (sealed) {
    res.cookies.set(INVITE_COOKIE, sealed, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: INVITE_MAX_AGE,
      path: "/",
    });
  }
  return res;
}
