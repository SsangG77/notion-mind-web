// WebGL 이 없는 브라우저에서 홈 전체가 오류 화면으로 바뀌어 로그인도 못 하던 문제(2026-12-27)가 되돌아오지 않게 고정한다.
// sigma 는 불러오기만 해도 WebGLRenderingContext 를 찾으므로, 그래프는 반드시 GraphGate 를 거쳐 띄워야 한다.
import { globSync, readFileSync } from "node:fs";
import assert from "node:assert";

const DIR = "src/features/graph/components/";
const direct = globSync("src/**/*.{ts,tsx}").filter((f) => {
  if (f === `${DIR}GraphGate.tsx`) return false;
  return /(from|import\()\s*["'][^"']*\/GraphView["']/.test(readFileSync(f, "utf8"));
});
assert.deepEqual(direct, [], "GraphView 를 직접 부르지 말고 GraphViewClient 를 쓸 것");

const gate = readFileSync(`${DIR}GraphGate.tsx`, "utf8");
assert.ok(/canUseWebGL/.test(gate), "sigma 를 부르기 전에 WebGL 을 확인해야 한다");
assert.ok(/getDerivedStateFromError/.test(gate), "그래프 오류가 페이지 전체로 번지지 않게 막아야 한다");
assert.ok(
  !/from\s+["'](sigma|@react-sigma)/.test(gate + readFileSync("src/features/graph/lib/webgl.ts", "utf8")),
  "확인하는 쪽이 sigma 를 부르면 확인하기도 전에 죽는다",
);

console.log("✓ WebGL 없는 브라우저 대비 4건 통과");
