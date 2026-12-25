import { timingSafeEqual } from "crypto";
import { supabaseAdmin } from "./supabase";

/**
 * Supabase 무료 플랜 일시정지 방지.
 *
 * 무료 프로젝트는 7일 동안 DB 요청이 적으면 자동으로 멈춘다. Vercel Cron(vercel.json)이 하루 한 번
 * /api/cron/keepalive 를 불러 가벼운 조회 하나를 보낸다. 데이터는 읽기만 하고 바꾸지 않는다.
 */

/** Vercel Cron 은 Authorization: Bearer <CRON_SECRET> 을 붙여 부른다. CRON_SECRET 미설정이면 항상 거절 */
export function isCronRequest(authorization: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || !authorization) return false;
  const a = Buffer.from(authorization);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** 행을 내려받지 않고 개수만 세는 조회 — DB 에 요청 한 건을 남기는 것이 목적 */
export async function pingDatabase(): Promise<void> {
  const { error } = await supabaseAdmin().from("workspaces").select("workspace_id", { count: "exact", head: true });
  if (error) throw new Error(`keepalive query failed: ${error.message}`);
}
