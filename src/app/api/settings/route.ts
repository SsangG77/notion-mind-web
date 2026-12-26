import { NextRequest, NextResponse } from "next/server";
import { getWorkspaceSettings, updateWorkspaceSettings } from "@/lib/billing";
import { applyPatch, type SettingsPatch } from "@/lib/settingsPatch";
import { planFor } from "@/lib/plan.server";
import { getConnection } from "@/lib/accounts";
import { readUid, UID_COOKIE } from "@/lib/session";

/**
 * 설정 행의 테넌트 키는 **계정에 매달린 연결**에서만 온다.
 * ⚠️ `nm_ws` 쿠키로 고르면 안 된다 — 봉인이 없는 평문이라 호출자가 아무 워크스페이스나 적어 넣을 수 있고,
 * Supabase 는 service 키로 접근하므로 DB 층에서도 안 막힌다(RLS 정책 없음).
 * 두 핸들러가 다시 갈라지지 않게 조회는 이 함수 하나를 쓴다.
 */
async function callerWorkspace(req: NextRequest): Promise<string | null> {
  const userId = readUid(req.cookies.get(UID_COOKIE)?.value);
  if (!userId) return null;
  try {
    return (await getConnection(userId))?.workspaceId ?? null;
  } catch (e) {
    console.error(e); // 조회 실패를 남의 워크스페이스로 떨어뜨리지 않는다
    return null;
  }
}

// Pro 전용 영구 설정. Free 는 클라이언트가 부르지 않는다(세션 한정)
// ⚠️ 못 읽었으면 빈 값이 아니라 오류를 준다 — 빈 값을 주면 저장된 게 없는 줄 알고 다음 저장에서 기존 핀과 숨김을 덮어쓴다
export async function GET(req: NextRequest) {
  const ws = await callerWorkspace(req);
  if (!ws) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if ((await planFor(req)) !== "pro") return NextResponse.json({ error: "pro_only" }, { status: 403 });
  try {
    return NextResponse.json(await getWorkspaceSettings(ws));
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "read_failed" }, { status: 502 });
  }
}

// 크기 상한 — 한 워크스페이스가 DB 를 무한히 키우지 못하게
const MAX_ENTRIES = 20000;

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isIds = (v: unknown): v is string[] => Array.isArray(v) && v.every((id) => typeof id === "string");
const isPoint = (v: unknown) => isObject(v) && Number.isFinite(v.x) && Number.isFinite(v.y);

function readPatch(body: unknown): SettingsPatch | null {
  if (!isObject(body)) return null;
  const { hide, show, pin, unpin, autoSync } = body;
  if (!isIds(hide) || !isIds(show) || !isIds(unpin)) return null;
  if (!isObject(pin) || !Object.values(pin).every(isPoint)) return null;
  if (autoSync !== undefined && typeof autoSync !== "boolean") return null;
  return { hide, show, pin: pin as SettingsPatch["pin"], unpin, autoSync };
}

/** 바뀐 것만 받아 지금 저장된 값에 합친다. 전체를 받아 덮어쓰면 다른 탭이나 기기가 저장한 것이 지워진다 */
export async function PATCH(req: NextRequest) {
  const ws = await callerWorkspace(req);
  if (!ws) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if ((await planFor(req)) !== "pro") return NextResponse.json({ error: "pro_only" }, { status: 403 });
  const patch = readPatch(await req.json().catch(() => null));
  if (!patch) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const saved = await updateWorkspaceSettings(ws, (now) => {
      const next = applyPatch(now, patch);
      return next.hidden.length > MAX_ENTRIES || Object.keys(next.pinned).length > MAX_ENTRIES ? null : next;
    });
    if (!saved) return NextResponse.json({ error: "too_large" }, { status: 413 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "write_failed" }, { status: 502 });
  }
}
