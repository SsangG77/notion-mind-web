import { langHref } from "./i18n";

/** 로그인을 시작한 화면. 구글과 노션 두 단계를 지나는 동안 쿠키로 들고 간다 */
export const NEXT_COOKIE = "nm_next";
export const NEXT_MAX_AGE = 1800;

// 정해 둔 화면으로만 돌려보낸다 — 받은 주소를 그대로 쓰면 로그인 뒤 남의 사이트로 보낼 수 있다
const ALLOWED = [langHref("en", "/pricing"), langHref("ko", "/pricing")];

export function safeNext(value: string | null | undefined): string | null {
  return value && ALLOWED.includes(value) ? value : null;
}

/** 로그인이 실패했을 때 갈 첫 화면 — 한국어 화면에서 시작했으면 한국어로 */
export function failPath(next: string | null, reason: string): string {
  const home = langHref(next && next === langHref("ko", "/pricing") ? "ko" : "en", "/");
  return `${home}?error=${encodeURIComponent(reason)}`;
}
