import type Graph from "graphology";
import { TAG_COLORS, type TagColor } from "../tokens";
import { parentDb } from "./graphFilter";

/**
 * DB별 색 구분 — DB마다 노션 선택 속성 색을 하나씩 주고, 그 안의 페이지도 같은 색으로 칠한다.
 * 선택 속성의 "값"이 아니라 색 이름과 색상값만 빌려 온다. 페이지마다 선택 속성이 여러 개라
 * 값으로 칠하려면 DB마다 어느 속성을 쓸지 고르게 해야 하고, DB 구분이라는 목적과도 어긋난다.
 */

/** 같은 DB 는 언제 봐도 같은 색이도록 id 로 자리를 정한다 — 수정순으로 정하면 동기화마다 색이 바뀐다 */
function slotOf(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % TAG_COLORS.length;
}

/** DB → 색. 자리가 겹치면 가장 덜 쓴 색으로 밀어, DB 가 색 수 이하면 전부 다른 색이 된다 */
export function assignDbColors(dbIds: string[]): Map<string, TagColor> {
  const n = TAG_COLORS.length;
  const used = new Array<number>(n).fill(0);
  const out = new Map<string, TagColor>();
  for (const id of [...dbIds].sort()) {
    const least = Math.min(...used);
    let slot = slotOf(id);
    while (used[slot] > least) slot = (slot + 1) % n;
    used[slot]++;
    out.set(id, TAG_COLORS[slot]);
  }
  return out;
}

/** 노드 → 색. DB 와 그 안의 페이지만 들어간다 — 어느 DB 에도 없는 페이지는 원래 색 그대로 */
export function nodeColors(graph: Graph): Map<string, TagColor> {
  const dbs = assignDbColors(graph.filterNodes((_id, a) => a.nodeType === "database"));
  const out = new Map(dbs);
  graph.forEachNode((id, a) => {
    if (a.nodeType === "database") return;
    const db = parentDb(graph, id);
    const color = db && dbs.get(db);
    if (color) out.set(id, color);
  });
  return out;
}

// 켜고 끄는 값 — 필터 패널이 바꾸고 캔버스가 읽는다. 다크 모드처럼 보기 취향이라 이 브라우저에 남긴다
const KEY = "nm:db-colors";
const listeners = new Set<() => void>();
let on: boolean | null = null;

export function getDbColorsOn(): boolean {
  if (on === null) {
    try {
      on = localStorage.getItem(KEY) === "1";
    } catch {
      on = false; // 스토리지 불가 환경
    }
  }
  return on;
}
export const getDbColorsOnServer = () => false;
export function setDbColorsOn(next: boolean) {
  on = next;
  try {
    localStorage.setItem(KEY, next ? "1" : "0");
  } catch {
    // 스토리지 불가 환경 — 이번 화면에서만 적용
  }
  listeners.forEach((l) => l());
}
export function subscribeDbColors(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
