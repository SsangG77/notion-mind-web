// DB별 색 구분 검사 — 색이 순서에 안 흔들리는지, 겹치지 않는지, 글자가 읽히는지.
// 그래프 화면은 노션 로그인이 필요해 눈으로 확인하기 어려우므로 로직과 대비를 여기서 고정한다.
import assert from "node:assert/strict";
import Graph from "graphology";
import { assignDbColors, nodeColors } from "../src/features/graph/lib/dbColors";
import { DARK, LIGHT, TAG_COLORS } from "../src/features/graph/tokens";

// 1. DB 가 색 수 이하면 전부 다른 색이다
const ids = Array.from({ length: TAG_COLORS.length }, (_, i) => `db-${i * 7}`);
assert.equal(new Set(assignDbColors(ids).values()).size, TAG_COLORS.length, "색이 겹치면 안 됨");

// 2. 노션은 최근 수정순으로 준다 — 순서가 바뀌어도 같은 DB 는 같은 색
assert.deepEqual(
  [...assignDbColors(ids)].sort(),
  [...assignDbColors([...ids].reverse())].sort(),
  "수신 순서에 색이 바뀌면 안 됨",
);

// 3. DB 가 색보다 많으면 고르게 나눠 쓴다
const many = assignDbColors(Array.from({ length: TAG_COLORS.length * 3 }, (_, i) => `x${i}`));
for (const c of TAG_COLORS) {
  assert.equal([...many.values()].filter((v) => v === c).length, 3, `${c} 는 세 번 쓰여야 함`);
}

// 4. DB 안의 페이지는 그 DB 의 색, 어느 DB 에도 없는 페이지와 관계형으로만 엮인 페이지는 색 없음
const g = new Graph();
g.addNode("d1", { nodeType: "database" });
g.addNode("d2", { nodeType: "database" });
for (const id of ["a", "b", "loose", "sub"]) g.addNode(id, { nodeType: "page" });
g.addEdge("d1", "a", { kind: "dbChild" });
g.addEdge("d2", "b", { kind: "dbChild" });
g.addEdge("a", "loose", { kind: "relation" });
g.addEdge("a", "sub", { kind: "pageChild" });
const colors = nodeColors(g);
assert.equal(colors.get("a"), colors.get("d1"));
assert.equal(colors.get("b"), colors.get("d2"));
assert.notEqual(colors.get("d1"), colors.get("d2"));
assert.equal(colors.has("loose"), false);
assert.equal(colors.has("sub"), false);

// 5. 라이트와 다크 모두 글자 대비 4.5 이상(WCAG AA)
const lum = (hex: string) => {
  const [r, gr, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * gr + 0.0722 * b;
};
for (const p of [LIGHT, DARK]) {
  for (const c of TAG_COLORS) {
    const [hi, lo] = [lum(p.text), lum(p.tags[c])].sort((x, y) => y - x);
    const ratio = (hi + 0.05) / (lo + 0.05);
    assert.ok(ratio >= 4.5, `${c} 대비 ${ratio.toFixed(1)}`);
  }
}

console.log("✓ DB별 색 구분 검사 통과");
