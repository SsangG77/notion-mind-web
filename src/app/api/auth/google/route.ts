import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getGoogleAuthorizeUrl, googleConfigured } from "@/lib/google";
import { NEXT_COOKIE, NEXT_MAX_AGE, safeNext } from "@/lib/loginReturn";

export function GET(req: NextRequest) {
  if (!googleConfigured()) {
    return NextResponse.json({ error: "google_not_configured" }, { status: 503 });
  }
  const state = randomBytes(16).toString("base64url");
  const res = NextResponse.redirect(getGoogleAuthorizeUrl(state));
  res.cookies.set("nm_google_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 600,
    path: "/",
  });
  // 돌아갈 화면이 없으면 지운다 — 앞서 요금제에서 누르고 만 로그인이 남아 엉뚱한 데로 가지 않게
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  if (next) {
    res.cookies.set(NEXT_COOKIE, next, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: NEXT_MAX_AGE,
      path: "/",
    });
  } else {
    res.cookies.delete(NEXT_COOKIE);
  }
  return res;
}
