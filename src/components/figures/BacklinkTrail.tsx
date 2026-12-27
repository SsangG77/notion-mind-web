import { FIGURES } from "@/content/figures";
import type { Lang } from "@/lib/i18n";
import { Edge, FigureFrame, NodeBox, Note } from "./parts";

/** 백링크 글의 독서 목록 예시 — 멘션 방향과 저절로 생기는 백링크 */
export default function BacklinkTrail({ lang }: { lang: Lang }) {
  const c = FIGURES[lang].trail;
  const n = "trail";
  return (
    <FigureFrame name={n} width={760} height={215} caption={c.caption}>
      <Edge d="M175 105 L279 78" arrow={n} />
      <Edge d="M175 125 L279 162" arrow={n} />
      <Edge d="M455 62 L564 40" arrow={n} />
      <Edge d="M455 78 L564 108" arrow={n} />
      <NodeBox x={100} y={115} w={150} label={c.weekly} />
      <Note x={100} y={147}>{c.none}</Note>
      <NodeBox x={370} y={70} w={170} label={c.book} />
      <Note x={370} y={102}>{c.from(c.weekly)}</Note>
      <NodeBox x={370} y={165} w={170} label={c.next} />
      <Note x={370} y={197}>{c.from(c.weekly)}</Note>
      <NodeBox x={645} y={35} w={150} label={c.hub1} />
      <Note x={645} y={67}>{c.from(c.book)}</Note>
      <NodeBox x={645} y={115} w={150} label={c.hub2} />
      <Note x={645} y={147}>{c.from(c.book)}</Note>
    </FigureFrame>
  );
}
