"use client";

import GraphView from "@/features/graph/components/GraphViewClient";
import { DEMO_ITEMS } from "./data";

export default function DemoGraphClient({ workspace }: { workspace: string }) {
  // 예시 화면은 로그인이 없으므로 Free 로 그린다. 개발 모드 토글도 숨긴다
  return <GraphView workspace={workspace} plan="free" unlocked={false} demoItems={DEMO_ITEMS} />;
}
