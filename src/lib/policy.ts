/**
 * 고친 약관과 개인정보 처리방침이 적용되는 날(한국 시간 0시). 영문판이 30일 전 공지를 약속한다.
 *
 * 그 전에는 `/privacy`, `/terms` 가 지금 적용 중인 판(`content/legal/current`)과 바뀔 판의 링크를 보여 주고,
 * 새 판에만 적힌 처리(친구 초대 기록)는 시작하지 않는다. 날이 지나면 저절로 새 판으로 바뀐다.
 * 지난 뒤에는 `content/legal/current` 를 지워도 된다. 다음에 또 고칠 때는 지금 판을 거기 복사하고 날짜만 바꾼다.
 */
export const POLICY_EFFECTIVE = "2027-01-25";

export function policyPending(now = Date.now()): boolean {
  return now < Date.parse(`${POLICY_EFFECTIVE}T00:00:00+09:00`);
}
