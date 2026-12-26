import { supabaseAdmin } from "./supabase";
import { promoUntil } from "./promo";

// 요금제 판정 — subscriptions 테이블 한 행이 곧 진실. 웹훅이 갱신, 여기서는 읽기만.
export type Plan = "free" | "pro";

export interface SubscriptionRow {
  /** 자체 계정 id — 요금제의 기준. 워크스페이스를 바꿔도 구독이 따라온다 */
  user_id: string;
  /** 어느 워크스페이스에서 결제했는지 (참고용) */
  workspace_id: string | null;
  customer_id: string;
  subscription_id: string;
  status: string;
  price_id: string | null;
  current_period_end: string | null;
}

// past_due = Paddle 이 재시도 중. 접근은 유지하고 배너만 띄우는 게 Paddle 권장.
const PRO_STATUSES = new Set(["active", "trialing", "past_due"]);

export function planFromStatus(status: string | null | undefined): Plan {
  return status && PRO_STATUSES.has(status) ? "pro" : "free";
}

export async function getSubscription(userId: string): Promise<SubscriptionRow | null> {
  const { data, error } = await supabaseAdmin()
    .from("subscriptions")
    .select("user_id, workspace_id, customer_id, subscription_id, status, price_id, current_period_end")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(`subscriptions read failed: ${error.message}`);
  return (data as SubscriptionRow | null) ?? null;
}

export interface PlanInfo {
  plan: Plan;
  /** 이벤트 코드로 받은 Pro 의 만료 시각(ISO). 결제 구독이거나 Free 면 null */
  promoUntil: string | null;
}

/**
 * 계정 요금제. Pro 가 되는 길은 두 가지 — 결제 구독, 그리고 이벤트 체험 코드.
 * Supabase 미설정(로컬 등)이면 free 로 폴백 — 결제 장애가 그래프를 막으면 안 됨.
 */
export async function getPlanInfo(userId: string | undefined): Promise<PlanInfo> {
  if (!userId) return { plan: "free", promoUntil: null };
  try {
    // 둘을 같이 물어본다 — 차례로 물으면 Free 사용자의 모든 요청에 왕복이 하나씩 더 붙는다
    const [sub, promo] = await Promise.all([getSubscription(userId), promoUntil(userId)]);
    if (planFromStatus(sub?.status) === "pro") return { plan: "pro", promoUntil: null };
    return promo ? { plan: "pro", promoUntil: promo } : { plan: "free", promoUntil: null };
  } catch (e) {
    console.error("getPlanInfo fallback to free:", e);
    return { plan: "free", promoUntil: null };
  }
}

export async function getPlan(userId: string | undefined): Promise<Plan> {
  return (await getPlanInfo(userId)).plan;
}

/**
 * 구독 행 쓰기. ⚠️ 키(`user_id`)는 체크아웃이 보낸 `customData` 에서 오므로 **결제한 사람이 고른 값**이다
 * — 남의 계정 id 를 넣으면 그 계정의 행을 덮어쓸 수 있었다(보안 감사 run-1 확정 결함).
 *
 * 그래서 **이미 활성인 구독을 다른 Paddle 고객이 덮어쓰는 경우만 거부**한다. 같은 고객의 갱신과 해지,
 * 구독이 없거나 이미 끝난 계정의 새 결제는 그대로 통과시킨다 — 본인 재구독을 막으면 안 되기 때문.
 */
export async function upsertSubscription(row: SubscriptionRow) {
  const existing = await getSubscription(row.user_id).catch((e) => {
    // 조회가 깨졌으면 덮어쓰지 않는다 — 웹훅은 500 으로 재시도된다
    throw new Error(`subscriptions guard read failed: ${e instanceof Error ? e.message : e}`);
  });
  if (
    existing &&
    existing.customer_id !== row.customer_id &&
    planFromStatus(existing.status) === "pro"
  ) {
    throw new Error(
      `subscriptions guard: refusing to replace an active subscription for user ${row.user_id} ` +
        `(existing customer ${existing.customer_id}, incoming ${row.customer_id})`,
    );
  }
  const { error } = await supabaseAdmin()
    .from("subscriptions")
    .upsert({ ...row, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) throw new Error(`subscriptions upsert failed: ${error.message}`);
}

// ---------- Pro 영구 설정 (숨김·핀) ----------

export interface WorkspaceSettings {
  hidden: string[];
  pinned: Record<string, { x: number; y: number }>;
  /** 자동 동기화 켜짐 여부 — Pro 전용 */
  autoSync: boolean;
}

export const EMPTY_SETTINGS: WorkspaceSettings = { hidden: [], pinned: {}, autoSync: false };

export async function getWorkspaceSettings(workspaceId: string): Promise<WorkspaceSettings> {
  const { data, error } = await supabaseAdmin()
    .from("workspace_settings")
    .select("hidden, pinned, auto_sync")
    .eq("workspace_id", workspaceId)
    .maybeSingle();
  if (error) throw new Error(`workspace_settings read failed: ${error.message}`);
  if (!data) return EMPTY_SETTINGS;
  const row = data as { hidden: string[]; pinned: WorkspaceSettings["pinned"]; auto_sync: boolean };
  return { hidden: row.hidden, pinned: row.pinned, autoSync: row.auto_sync };
}

/**
 * 지금 행을 읽어 `change` 를 적용하고 쓴다. 두 탭이나 기기가 동시에 저장해도 서로 지우지 않게,
 * 읽은 뒤로 행이 그대로일 때만(`updated_at` 비교) 쓰고 아니면 새로 읽어 다시 한다.
 * `change` 가 null 을 주면 쓰지 않고 false 를 돌려준다.
 */
export async function updateWorkspaceSettings(
  workspaceId: string,
  change: (now: WorkspaceSettings) => WorkspaceSettings | null,
): Promise<boolean> {
  const table = () => supabaseAdmin().from("workspace_settings");
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error: readErr } = await table()
      .select("hidden, pinned, auto_sync, updated_at")
      .eq("workspace_id", workspaceId)
      .maybeSingle();
    if (readErr) throw new Error(`workspace_settings read failed: ${readErr.message}`);
    const row = data as {
      hidden: string[];
      pinned: WorkspaceSettings["pinned"];
      auto_sync: boolean;
      updated_at: string;
    } | null;
    const next = change(
      row ? { hidden: row.hidden, pinned: row.pinned, autoSync: row.auto_sync } : EMPTY_SETTINGS,
    );
    if (!next) return false;
    const values = {
      hidden: next.hidden,
      pinned: next.pinned,
      auto_sync: next.autoSync,
      updated_at: new Date().toISOString(),
    };
    if (row) {
      const { data: written, error } = await table()
        .update(values)
        .eq("workspace_id", workspaceId)
        .eq("updated_at", row.updated_at)
        .select("workspace_id");
      if (error) throw new Error(`workspace_settings update failed: ${error.message}`);
      if (written.length > 0) return true;
    } else {
      const { error } = await table().insert({ workspace_id: workspaceId, ...values });
      if (!error) return true;
      // 23505 = 그 사이 다른 탭이 첫 행을 만들었다 → 다시 읽어 합친다
      if ((error as { code?: string }).code !== "23505") {
        throw new Error(`workspace_settings insert failed: ${error.message}`);
      }
    }
  }
  throw new Error("workspace_settings update kept conflicting");
}

// ---------- 해지 사유 ----------

/** 해지 만류 화면에서 받은 응답. 선택 사항이며 해지를 막지 않는다 */
export async function saveCancellationFeedback(userId: string, reason: string | null, detail: string | null) {
  const { error } = await supabaseAdmin()
    .from("cancellation_feedback")
    .insert({ user_id: userId, reason, detail });
  if (error) throw new Error(`cancellation_feedback insert failed: ${error.message}`);
}
