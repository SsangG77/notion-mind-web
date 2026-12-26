// 초대 코드 봉인, 늘어난 노드 상한, 로그인 뒤 돌아갈 화면 검사.
import assert from "node:assert/strict";
import { inviteCode, sealInvite } from "../src/lib/invite";
import { decrypt } from "../src/lib/crypto";
import { freeNodeLimit } from "../src/lib/nodeLimit";
import { failPath, safeNext } from "../src/lib/loginReturn";
import { POLICY_EFFECTIVE, policyPending } from "../src/lib/policy";

process.env.TOKEN_ENCRYPTION_KEY = "0".repeat(64); // 검사용 가짜 키

const cookie = sealInvite(inviteCode("user-1"), 1234);
assert.deepEqual(JSON.parse(decrypt(cookie!, "invite")), { by: "user-1", at: 1234 });
for (const bad of ["", "abc", inviteCode("user-1").slice(0, -2)]) assert.equal(sealInvite(bad), null);

assert.equal(freeNodeLimit(0, false), 1000);
assert.equal(freeNodeLimit(0, true), 1200);
assert.equal(freeNodeLimit(1, false), 1200);
assert.equal(freeNodeLimit(5, true), 2200);
assert.equal(freeNodeLimit(50, false), 2000, "초대 인원 상한");

assert.equal(safeNext("/pricing"), "/pricing");
assert.equal(safeNext("/ko/pricing"), "/ko/pricing");
for (const bad of [null, "", "//evil.com", "https://evil.com/pricing", "/ko/pricing/../x", "/graph"]) {
  assert.equal(safeNext(bad), null, `막아야 함: ${bad}`);
}
assert.equal(failPath("/ko/pricing", "access_denied"), "/ko?error=access_denied");
assert.equal(failPath(null, "access_denied"), "/?error=access_denied");

// 새 처리방침은 한국 시간 0시부터 적용
const midnight = Date.parse(`${POLICY_EFFECTIVE}T00:00:00+09:00`);
assert.equal(policyPending(midnight - 1), true);
assert.equal(policyPending(midnight), false);

console.log("✓ 초대와 로그인 복귀 검사 통과");
