/** 글 그림의 공통 부품 — 그래프 화면의 노드와 같은 색과 입체 블록을 쓴다 */

const INK = "fill-[#37352F] dark:fill-[#EDEDEC]";
const MUTED = "fill-[#73726E] dark:fill-[#A8A6A0]";
const LINE = "stroke-[#8F8D87] dark:stroke-[#8A8882]";

/** 그림 틀 — 좁은 화면에서는 글자가 뭉개지지 않게 줄이는 대신 옆으로 넘긴다 */
export function FigureFrame({
  name,
  width,
  height,
  caption,
  children,
}: {
  /** 화살촉 id 가 다른 그림과 겹치지 않게 하는 이름 */
  name: string;
  width: number;
  height: number;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="not-prose my-6" data-testid={`figure_${name}`}>
      <div className="overflow-x-auto rounded-[8px] border border-[#E9E9E7] bg-white p-3 dark:border-[#3A3A3A] dark:bg-[#202020]">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={caption}
          className="h-auto w-full min-w-[560px]"
        >
          <defs>
            <marker id={`arrow-${name}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L8 4 L0 8 z" className="fill-[#8F8D87] dark:fill-[#8A8882]" />
            </marker>
          </defs>
          {children}
        </svg>
      </div>
      <figcaption className="mt-2 text-xs text-[#73726E] dark:text-[#A8A6A0]">{caption}</figcaption>
    </figure>
  );
}

/** 가운데 좌표로 놓는 노드 블록. db 면 제목이 굵고 면이 한 단계 어둡다 */
export function NodeBox({
  x,
  y,
  w,
  h = 32,
  label,
  sub,
  db = false,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  label: string;
  sub?: string;
  db?: boolean;
}) {
  const left = x - w / 2;
  const top = y - h / 2;
  return (
    <g>
      <rect x={left + 3} y={top + 3} width={w} height={h} rx={5} className="fill-[#2E2C27] dark:fill-black" />
      <rect
        x={left}
        y={top}
        width={w}
        height={h}
        rx={5}
        strokeWidth={1.3}
        className={`stroke-[#2E2C27] dark:stroke-black ${
          db ? "fill-[#F4F3EF] dark:fill-[#35342F]" : "fill-[#FDFDFC] dark:fill-[#2B2A27]"
        }`}
      />
      <text
        x={x}
        y={sub ? y - 4 : y + 4.5}
        textAnchor="middle"
        fontSize={13}
        fontWeight={db ? 600 : 400}
        className={INK}
      >
        {label}
      </text>
      {sub && (
        <text x={x} y={y + 14} textAnchor="middle" fontSize={11} className={MUTED}>
          {sub}
        </text>
      )}
    </g>
  );
}

/** 연결선 — relation 이면 점선, arrow 에 그림 이름을 주면 끝에 화살촉 */
export function Edge({ d, relation = false, arrow }: { d: string; relation?: boolean; arrow?: string }) {
  return (
    <path
      d={d}
      fill="none"
      strokeWidth={1.6}
      strokeDasharray={relation ? "6 5" : undefined}
      markerEnd={arrow ? `url(#arrow-${arrow})` : undefined}
      className={LINE}
    />
  );
}

export function Note({
  x,
  y,
  anchor = "middle",
  strong = false,
  children,
}: {
  x: number;
  y: number;
  anchor?: "start" | "middle";
  strong?: boolean;
  children: string;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={strong ? 13 : 11.5}
      fontWeight={strong ? 600 : 400}
      className={strong ? INK : MUTED}
    >
      {children}
    </text>
  );
}
