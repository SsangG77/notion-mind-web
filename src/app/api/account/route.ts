import { NextRequest, NextResponse } from "next/server";
import { deleteAccount } from "@/lib/accountDeletion";
import { clearUid, readUid, UID_COOKIE } from "@/lib/session";

// 회원 탈퇴 — 대상은 봉인된 세션 쿠키의 계정뿐이다. 요청에서 계정 id 를 받지 않는다
export async function DELETE(req: NextRequest) {
  const userId = readUid(req.cookies.get(UID_COOKIE)?.value);
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    await deleteAccount(userId);
  } catch (e) {
    console.error("deleteAccount failed:", e);
    return NextResponse.json({ error: "delete_failed" }, { status: 502 });
  }
  const res = NextResponse.json({ ok: true });
  clearUid(res);
  res.cookies.delete("nm_ws");
  res.cookies.delete("nm_workspace");
  return res;
}
