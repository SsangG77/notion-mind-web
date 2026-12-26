// 핀과 숨김이 지켜지는지 검사 — 여러 탭이 번갈아 저장해도 서로 안 지우는지, 겹침을 풀 때 핀이 안 움직이는지.
import assert from "node:assert/strict";
import Graph from "graphology";
import { applyPatch, diffSettings } from "../src/lib/settingsPatch";
import { separateRects } from "../src/features/graph/lib/separateRects";
import type { WorkspaceSettings } from "../src/lib/billing";

const base: WorkspaceSettings = { hidden: ["h"], pinned: { p: { x: 1, y: 1 } }, autoSync: false };

// 1. 바뀐 게 없으면 보내지 않는다
assert.equal(diffSettings(base, { ...base, hidden: ["h"], pinned: { p: { x: 1, y: 1 } } }), null);

// 2. 같은 상태에서 시작한 두 탭이 따로 저장해도 둘 다 남는다
const tabA = diffSettings(base, { ...base, pinned: { ...base.pinned, a: { x: 2, y: 2 } } })!;
const tabB = diffSettings(base, { hidden: ["h", "b"], pinned: base.pinned, autoSync: true })!;
for (const order of [[tabA, tabB], [tabB, tabA]]) {
  const saved = order.reduce(applyPatch, base);
  assert.deepEqual([...saved.hidden].sort(), ["b", "h"]);
  assert.deepEqual(saved.pinned, { p: { x: 1, y: 1 }, a: { x: 2, y: 2 } });
  assert.equal(saved.autoSync, true);
}

// 3. 다른 탭이 옮긴 핀을, 그 핀을 안 건드린 탭의 저장이 되돌리지 않는다
const moved = applyPatch(base, diffSettings(base, { ...base, pinned: { p: { x: 9, y: 9 } } })!);
assert.deepEqual(applyPatch(moved, tabB).pinned.p, { x: 9, y: 9 });

// 4. 핀 해제와 다시 보이기는 지워진다
const cleared = applyPatch(base, diffSettings(base, { hidden: [], pinned: {}, autoSync: false })!);
assert.deepEqual(cleared, { hidden: [], pinned: {}, autoSync: false });

// 5. 겹침을 풀어도 핀은 제자리, 핀이 아닌 노드는 비켜난다
const settle = { gapX: 920, gapY: 580 };
const g = new Graph();
const node = (id: string, x: number, y: number, pinned = false) =>
  g.addNode(id, { x, y, blockHalfW: 100, blockHalfH: 25, ...(pinned ? { pinned: true } : {}) });
node("pin", 0, 0, true);
node("near", 50, 30);
separateRects(g, settle);
assert.deepEqual([g.getNodeAttribute("pin", "x"), g.getNodeAttribute("pin", "y")], [0, 0]);
const away = [Math.abs(g.getNodeAttribute("near", "x")), Math.abs(g.getNodeAttribute("near", "y"))];
assert.ok(away[0] >= 1120 || away[1] >= 630, `핀 옆 노드가 안 비켜남: ${away}`);

// 6. 핀끼리 겹치거나 핀 사이에 자리가 없어도 멈추고, 핀은 그대로다
g.clear();
for (let i = 0; i < 1000; i++) node(`n${i}`, (i % 32) * 300, Math.floor(i / 32) * 200, i % 5 === 0);
const before = g.filterNodes((_, a) => a.pinned).map((id) => [id, g.getNodeAttribute(id, "x"), g.getNodeAttribute(id, "y")]);
const t0 = Date.now();
separateRects(g, settle);
const took = Date.now() - t0;
for (const [id, x, y] of before) {
  assert.deepEqual([g.getNodeAttribute(id, "x"), g.getNodeAttribute(id, "y")], [x, y]);
}
console.log(`✓ 핀과 숨김 검사 통과 (노드 1,000개, 핀 ${before.length}개 정리 ${took}ms)`);
