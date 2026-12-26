export const FREE_NODE_LIMIT = 1000;
// Pro 상한 — "무제한"이되 브라우저가 버틸 범위. 넘으면 최근 수정순 상위만
export const PRO_NODE_LIMIT = 20000;

/** 초대 한 건마다 초대한 사람과 초대받은 사람이 각각 더 받는 노드 수 */
export const INVITE_BONUS = 200;
/** 초대한 사람에게 쳐 주는 최대 인원 — 워크스페이스는 공짜로 계속 만들 수 있어 총량을 묶는다 */
export const INVITE_MAX = 5;

/** @param invited 내가 초대한 사람 수 @param wasInvited 나도 초대받아 들어왔는지 */
export function freeNodeLimit(invited: number, wasInvited: boolean): number {
  return FREE_NODE_LIMIT + INVITE_BONUS * (Math.min(invited, INVITE_MAX) + (wasInvited ? 1 : 0));
}
