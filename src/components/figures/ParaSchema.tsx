import { FIGURES } from "@/content/figures";
import type { Lang } from "@/lib/i18n";
import { Edge, FigureFrame, NodeBox, Note } from "./parts";

/** 세컨드 브레인 글의 데이터베이스 구조 — 이름은 본문에서 만들라고 한 이름 그대로 */
export default function ParaSchema({ lang }: { lang: Lang }) {
  const c = FIGURES[lang].para;
  return (
    <FigureFrame name="para" width={760} height={235} caption={c.caption}>
      <Edge d="M270 50 L490 50" relation />
      <Edge d="M210 76 L330 164" relation />
      <Edge d="M550 76 L430 164" relation />
      <Edge d="M480 178 C 560 150, 560 230, 480 202" relation />
      <NodeBox x={170} y={50} w={200} h={52} label="Projects" sub={c.projectsProps} db />
      <NodeBox x={590} y={50} w={200} h={52} label="Areas" sub={c.areasProps} db />
      <NodeBox x={380} y={190} w={200} h={52} label="Notes" sub={c.notesProps} db />
      <Note x={552} y={194} anchor="start">{c.self}</Note>
    </FigureFrame>
  );
}
