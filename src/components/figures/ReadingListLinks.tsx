import { FIGURES } from "@/content/figures";
import type { Lang } from "@/lib/i18n";
import { Edge, FigureFrame, NodeBox, Note } from "./parts";

/** 옵시디언 비교 글의 독서 목록 예시 — 같은 연결 셋이 두 앱에서 놓이는 자리 */
export default function ReadingListLinks({ lang }: { lang: Lang }) {
  const c = FIGURES[lang].reading;
  return (
    <FigureFrame name="reading" width={760} height={250} caption={c.caption}>
      <Note x={20} y={24} anchor="start" strong>{c.left}</Note>
      <Edge d="M185 140 L85 70" />
      <Edge d="M185 140 L290 70" />
      <Edge d="M185 140 L185 215" />
      <NodeBox x={85} y={70} w={120} label={c.topics[0]} />
      <NodeBox x={290} y={70} w={130} label={c.topics[1]} />
      <NodeBox x={185} y={215} w={120} label={c.weekly} />
      <NodeBox x={185} y={140} w={170} h={38} label={c.book} db />

      <Edge d="M392 14 L392 236" relation />
      <Note x={420} y={24} anchor="start" strong>{c.right}</Note>
      {c.places.map(([where, what], i) => (
        <NodeBox key={where} x={580} y={70 + i * 68} w={310} h={50} label={where} sub={what} />
      ))}
    </FigureFrame>
  );
}
