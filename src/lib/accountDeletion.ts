import { getSubscription } from "./billing";
import { paddle } from "./paddle";
import { supabaseAdmin } from "./supabase";

/**
 * 회원 탈퇴 — 구독을 즉시 해지한 뒤 계정 자료를 모두 지운다.
 *
 * ⚠️ 순서를 바꾸면 안 된다. 자료를 먼저 지우면 해지가 실패했을 때 구독 번호를 잃어 결제가 계속된다.
 * 반대로 해지만 되고 삭제가 실패하면 다시 누르면 된다 — 이미 해지된 구독은 건너뛴다.
 * 지우는 범위는 `scripts/data-retention.sql` 의 `delete_account` 한 곳에 있다.
 */
export async function deleteAccount(userId: string): Promise<void> {
  const sub = await getSubscription(userId);
  if (sub && sub.status !== "canceled") {
    // 우리 행은 웹훅만큼 늦을 수 있어 Paddle 의 지금 상태를 본다
    const current = await paddle().subscriptions.get(sub.subscription_id);
    if (current.status !== "canceled") {
      await paddle().subscriptions.cancel(sub.subscription_id, { effectiveFrom: "immediately" });
    }
  }
  const { error } = await supabaseAdmin().rpc("delete_account", { p_user_id: userId });
  if (error) throw new Error(`delete_account failed: ${error.message}`);
}
