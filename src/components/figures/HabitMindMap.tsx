import { FIGURES } from "@/content/figures";
import type { Lang } from "@/lib/i18n";
import { Edge, FigureFrame, NodeBox } from "./parts";

// 가지 넷의 자리 — 왼쪽 위, 왼쪽 아래, 오른쪽 위, 오른쪽 아래
const SPOTS = [
  { side: -1, y: 75 },
  { side: -1, y: 215 },
  { side: 1, y: 75 },
  { side: 1, y: 215 },
];
const CENTER = { x: 380, y: 145 };

/** 마인드맵 글의 예시 지도 */
export default function HabitMindMap({ lang }: { lang: Lang }) {
  const c = FIGURES[lang].habit;
  return (
    <FigureFrame name="habit" width={760} height={290} caption={c.caption}>
      {c.branches.map((b, i) => {
        const { side, y } = SPOTS[i];
        const bx = CENTER.x + side * 140;
        const lx = CENTER.x + side * 288;
        return (
          <g key={b.name}>
            <Edge d={`M${CENTER.x} ${CENTER.y} L${bx} ${y}`} />
            {b.leaves.map((leaf, j) => {
              const ly = y + (j ? 25 : -25);
              return (
                <g key={leaf}>
                  <Edge d={`M${bx} ${y} L${lx} ${ly}`} />
                  <NodeBox x={lx} y={ly} w={172} label={leaf} />
                </g>
              );
            })}
            <NodeBox x={bx} y={y} w={96} label={b.name} db />
          </g>
        );
      })}
      <NodeBox x={CENTER.x} y={CENTER.y} w={156} h={40} label={c.center} db />
    </FigureFrame>
  );
}
