import { NextRequest, NextResponse } from "next/server";
import { isCronRequest, pingDatabase } from "@/lib/keepalive";

// Vercel Cron 전용(하루 1회, vercel.json). Supabase 무료 프로젝트가 활동 부족으로 멈추지 않게 조회 한 건을 보낸다.
export async function GET(req: NextRequest) {
  if (!isCronRequest(req.headers.get("authorization"))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  try {
    await pingDatabase();
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[cron/keepalive]", e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
