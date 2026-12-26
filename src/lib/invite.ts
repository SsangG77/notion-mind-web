import { supabaseAdmin } from "./supabase";
import { decrypt, encrypt } from "./crypto";
import { FREE_NODE_LIMIT, freeNodeLimit } from "./nodeLimit";

/**
 * 친구 초대 — 초대 링크로 들어온 **새 계정**이 노션을 연결하면 양쪽의 Free 노드 상한이 오른다.
 *
 * 기록은 `referrals` 한 곳(스키마는 `scripts/referrals.sql`)이고 상한은 거기서 셀 때마다 계산한다 —
 * 보너스 숫자를 따로 저장하면 탈퇴나 정책 변경 때 두 값이 어긋난다.
 * 코드는 계정 id 를 봉인한 값이라 따로 발급해 저장하지 않는다.
 */
export const INVITE_COOKIE = "nm_invite";
export const INVITE_MAX_AGE = 60 * 60 * 24 * 30;

export function inviteCode(userId: string): string {
  return encrypt(userId, "invite");
}

/** 초대 링크를 누른 시각을 코드와 함께 봉인한다. 코드가 아니면 null */
export function sealInvite(code: string, now = Date.now()): string | null {
  try {
    return encrypt(JSON.stringify({ by: decrypt(code, "invite"), at: now }), "invite");
  } catch {
    return null;
  }
}

/** 노션 연결까지 마친 뒤 부른다. 같은 계정과 워크스페이스는 한 번만 — DB 의 기본키와 유니크가 막는다 */
export async function recordInvite(cookie: string, userId: string, workspaceId: string): Promise<void> {
  let by: unknown, at: unknown;
  try {
    ({ by, at } = JSON.parse(decrypt(cookie, "invite")) as { by: unknown; at: unknown });
  } catch {
    return; // 위조, 손상
  }
  if (typeof by !== "string" || typeof at !== "number" || by === userId) return;

  const sb = supabaseAdmin();
  const [me, sameTeam] = await Promise.all([
    sb.from("app_users").select("created_at").eq("id", userId).maybeSingle(),
    sb.from("notion_connections").select("user_id").eq("workspace_id", workspaceId).neq("user_id", userId).limit(1),
  ]);
  if (me.error) throw new Error(`app_users read failed: ${me.error.message}`);
  if (sameTeam.error) throw new Error(`notion_connections read failed: ${sameTeam.error.message}`);
  // 링크를 누르기 전부터 있던 계정은 초대한 게 아니다
  const createdAt = Date.parse((me.data as { created_at: string } | null)?.created_at ?? "");
  if (!(createdAt >= at)) return;
  // 이미 쓰고 있는 워크스페이스에 구글 계정만 새로 만들어 붙인 경우
  if ((sameTeam.data ?? []).length > 0) return;

  const { error } = await sb
    .from("referrals")
    .insert({ invited_user_id: userId, invited_workspace_id: workspaceId, inviter_user_id: by });
  // 23505 = 이미 초대로 센 계정이나 워크스페이스, 23503 = 초대한 사람이 그 사이 탈퇴
  const code = (error as { code?: string } | null)?.code;
  if (error && code !== "23505" && code !== "23503") throw new Error(`referrals insert failed: ${error.message}`);
}

export interface InviteState {
  /** 내 링크로 들어온 사람 수 */
  invited: number;
  /** 초대로 오른 것까지 더한 Free 노드 상한 */
  limit: number;
}

/** 읽지 못하면 기본 상한으로 — 초대 기록이 그래프를 막으면 안 된다 */
export async function getInviteState(userId: string | null): Promise<InviteState> {
  if (!userId) return { invited: 0, limit: FREE_NODE_LIMIT };
  try {
    const table = () => supabaseAdmin().from("referrals");
    const [sent, got] = await Promise.all([
      table().select("invited_user_id", { count: "exact", head: true }).eq("inviter_user_id", userId),
      table().select("invited_user_id", { count: "exact", head: true }).eq("invited_user_id", userId),
    ]);
    if (sent.error || got.error) throw new Error(`referrals read failed: ${(sent.error ?? got.error)?.message}`);
    const invited = sent.count ?? 0;
    return { invited, limit: freeNodeLimit(invited, (got.count ?? 0) > 0) };
  } catch (e) {
    console.error("getInviteState fallback:", e);
    return { invited: 0, limit: FREE_NODE_LIMIT };
  }
}
