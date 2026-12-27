// 노션 선택 속성 색 — DB별 색 구분에 쓴다. 회색과 기본색은 뺐다: 색을 안 칠한 노드와 구분이 안 된다
export const TAG_COLORS = [
  "blue",
  "orange",
  "green",
  "pink",
  "yellow",
  "purple",
  "red",
  "brown",
] as const;
export type TagColor = (typeof TAG_COLORS)[number];

// 디자인 탭 확정 토큰 — 캔버스 드로잉용 JS 상수 (라이트/다크)
export interface Palette {
  bg: string;
  dot: string;
  surface: string;
  pageFace: string;
  dbFace: string;
  extrude: string;
  text: string;
  border: string;
  accent: string;
  /** 소속선(DB 안 페이지, 페이지 안 페이지와 DB) — 뼈대라 배경으로 물러남 */
  edgeHierarchy: string;
  /** 관계형 점선 — 이 제품에서 보는 선이라 소속선보다 진함. 액센트는 호버 표시와 겹쳐 쓰지 않음 */
  edgeRelation: string;
  /** 호버 포커스 밖 엣지의 고스트 색 (배경에 가깝게) */
  edgeDim: string;
  /** DB별 색 구분을 켰을 때의 노드 면 색 */
  tags: Record<TagColor, string>;
}

export const LIGHT: Palette = {
  bg: "#FFFFFF",
  dot: "#E9E9E7",
  surface: "#F7F6F3",
  pageFace: "#FDFDFC",
  dbFace: "#F4F3EF",
  extrude: "#2E2C27",
  text: "#37352F",
  border: "#E9E9E7",
  accent: "#2383E2",
  edgeHierarchy: "#C9C7C1",
  edgeRelation: "#57564F",
  edgeDim: "#E7E6E2",
  // 노션 라이트 모드 선택 속성 배경(알파 0.2)을 흰 배경에 합친 값
  tags: {
    blue: "#CCE4F9",
    orange: "#FDDFCC",
    green: "#CCE7E1",
    pink: "#F8CCE6",
    yellow: "#FBEECC",
    purple: "#E1D3F8",
    red: "#FFCCD1",
    brown: "#E8D5CC",
  },
};

// 다크 노드 면·돌출·텍스트는 디자인 탭 확정값, 엣지 회색·도트는 대비 맞춘 파생값
export const DARK: Palette = {
  bg: "#191919",
  dot: "#2F2F2F",
  surface: "#202020",
  pageFace: "#2B2A27",
  dbFace: "#35342F",
  extrude: "#000000",
  text: "#EDEDEC",
  border: "#2F2F2F",
  accent: "#2383E2",
  edgeHierarchy: "#4A4844",
  edgeRelation: "#A8A6A0",
  edgeDim: "#212120",
  // 노션 다크 모드 선택 속성 색을 배경에 합친 값. 노션의 알파 0.5 는 노랑에서 글자 대비가 3.6 이라 0.4 로 낮췄다
  tags: {
    blue: "#304D60",
    orange: "#75502A",
    green: "#2E534D",
    pink: "#69314F",
    yellow: "#75672C",
    purple: "#4D3B65",
    red: "#753D39",
    brown: "#4A3D37",
  },
};

// 현재 테마 팔레트 — 캔버스 draw 함수들이 매 프레임 참조 (교체는 applyTheme로만)
export const T: Palette = { ...LIGHT };

export function applyTheme(dark: boolean) {
  Object.assign(T, dark ? DARK : LIGHT);
}

// 노드 픽킹 반경(px) — sigma 히트 판정 겸 블록 스케일 기준
export const DB_NODE_SIZE = 12;
export const PAGE_NODE_SIZE = 8;
