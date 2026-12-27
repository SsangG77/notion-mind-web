"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Graph from "graphology";
import { SigmaContainer } from "@react-sigma/core";
import "@react-sigma/core/lib/style.css";
import { useGraphData } from "../hooks/useGraphData";
import { useTheme } from "../hooks/useTheme";
import { useWorkspaceSettings } from "../hooks/useWorkspaceSettings";
import { useAutoSync } from "../hooks/useAutoSync";
import { drawNodeHover, drawNodeLabel, setSelected } from "../drawNode";
import ContainerResize from "./ContainerResize";
import LayoutManager from "./LayoutManager";
import RelationEdgesLayer from "./RelationEdgesLayer";
import GraphFilters from "./GraphFilters";
import DbColors from "./DbColors";
import NodeInteractions from "./NodeInteractions";
import NodeDetailPanel, { type Selection } from "./NodeDetailPanel";
import { useLang } from "@/features/i18n/LangProvider";
import { langHref } from "@/lib/i18n";
import PageCountChip from "./PageCountChip";
import ThemeToggle from "./ThemeToggle";
import TopBar from "./TopBar";
import ZoomControls from "./ZoomControls";
import ThemeSync from "./ThemeSync";
import ViewportMemory from "./ViewportMemory";
import FitToGraph from "./FitToGraph";
import type { Plan } from "@/lib/billing";
import type { GraphItem } from "@/types/graph";
import { FREE_NODE_LIMIT } from "@/lib/nodeLimit";
import type { InviteInfo } from "./InviteRow";
import { useT } from "@/features/i18n/LangProvider";

const SIGMA_SETTINGS = {
  defaultDrawNodeLabel: drawNodeLabel,
  defaultDrawNodeHover: drawNodeHover,
  labelRenderedSizeThreshold: 0,
  labelGridCellSize: 1, // 모든 노드 블록을 항상 렌더 — 블록이 곧 노드 본체
  labelDensity: Infinity,
  renderEdgeLabels: false,
  // 자동 화면 맞춤 해제 — 좌표 1단위 = 1px(기본 배율)인 큰 캔버스. 전체가 화면에 들어갈 필요 없음
  autoRescale: false,
  // 컨테이너가 잠깐 0px이 돼도(탭 숨김·라우트 전환) 예외 대신 버팀 — 복귀는 ContainerResize가 처리
  allowInvalidContainer: true,
  minCameraRatio: 0.05,
  maxCameraRatio: 100,
  stagePadding: 60,
  // 소속선 두께 하한(화면 px). 기본 1.7 은 WebGL 안티앨리어싱 때문에 1px 머리카락 선으로 보여 2.2 로 올림(2026-11-01)
  minEdgeThickness: 2.2,
};

export default function GraphView({
  workspace,
  plan,
  unlocked,
  promoUntil,
  demoItems,
  invite,
}: {
  workspace?: string;
  plan: Plan;
  /** 개발 모드가 열려 있을 때만 설정 패널에 요금제 토글을 보여준다 */
  unlocked: boolean;
  /** 이벤트 코드로 Pro 인 경우 그 만료 시각 — 관리할 구독이 없으므로 기간만 보여준다 */
  promoUntil?: string | null;
  /** 로그인 없는 예시 화면 — 주면 서버 대신 이 데이터를 그린다 */
  demoItems?: GraphItem[];
  /** 친구 초대 링크와 지금까지 받은 것 — 예시 화면에는 없다 */
  invite?: InviteInfo;
}) {
  const t = useT();
  const lang = useLang();
  const freeLimit = invite?.limit ?? FREE_NODE_LIMIT;
  const { data, error, loading, gen, lastSync, reload } = useGraphData(plan, demoItems, freeLimit);
  const { dark, toggle } = useTheme();
  const { ready, settings, persist, autoSync, setAutoSync } = useWorkspaceSettings(plan);
  useAutoSync(plan, autoSync, reload);
  // 그래프 인스턴스는 한 번만 생성 — 배치·재동기화는 LayoutManager가 내용만 갱신
  const graph = useMemo(() => new Graph(), []);
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      (window as unknown as { __nmGraph: Graph }).__nmGraph = graph; // 디버그 콘솔용
    }
  }, [graph]);

  const empty = !loading && !error && data != null && data.nodes.length === 0;

  // 상세 패널 선택 — 캔버스 드로잉과 상태 공유
  const [selection, setSelection] = useState<Selection | null>(null);
  // 닫기 요청 — 패널이 슬라이드 아웃을 끝낸 뒤 실제 해제 (빈 영역 클릭 포함 모든 경로 동일)
  const [closeRequest, setCloseRequest] = useState(0);
  useEffect(() => {
    setSelected(selection?.id ?? null);
  }, [selection]);

  const handleSelect = (next: Selection | null) => {
    if (next) setSelection(next);
    else if (selection) setCloseRequest((n) => n + 1); // 즉시 제거 대신 닫기 애니메이션
  };

  return (
    <div className="relative h-full w-full" data-testid="graph_canvas">
      <SigmaContainer
        graph={graph}
        settings={SIGMA_SETTINGS}
        className="!h-full !w-full !bg-transparent"
      >
        <ThemeSync dark={dark} />
        <ContainerResize />
        <LayoutManager data={data} gen={gen} loading={loading} ready={ready} settings={settings} />
        <RelationEdgesLayer />
        <GraphFilters />
        <DbColors />
        <NodeInteractions onSelect={handleSelect} onPersist={persist} />
        {selection && (
          <NodeDetailPanel
            selection={selection}
            onSelect={setSelection}
            onClose={() => setSelection(null)}
            closeRequest={closeRequest}
            plan={plan}
          />
        )}
        <TopBar
          loading={loading}
          lastSync={lastSync}
          onReload={reload}
          workspace={workspace}
          plan={plan}
          unlocked={unlocked}
          promoUntil={promoUntil}
          autoSync={autoSync}
          onAutoSync={setAutoSync}
          invite={invite}
        />
        <ThemeToggle dark={dark} onToggle={toggle} />
        <PageCountChip
          nodeCount={data?.nodes.length ?? 0}
          truncated={data?.truncated ?? false}
          plan={plan}
          freeLimit={freeLimit}
        />
        <ZoomControls shifted={!!selection} />
        {demoItems ? (
          <FitToGraph ready={!loading && data != null} />
        ) : (
          <ViewportMemory ready={!loading && data != null} />
        )}
      </SigmaContainer>

      {/* 첫 배치 전 로딩 */}
      {loading && !data && (
        <Overlay>
          <p className="text-sm text-[#37352F] dark:text-[#EDEDEC]">{t.graphLoading}</p>
          <p className="text-xs text-[#91908C]">{t.graphLoadingHint}</p>
        </Overlay>
      )}

      {/* 점진 로딩 진행 표시 — 그래프는 뒤에서 자라는 중 */}
      {loading && data && (
        <div
          data-testid="sync_progress"
          className="absolute left-1/2 top-4 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#E9E9E7] bg-white/90 px-4 py-1.5 text-xs text-[#37352F] shadow-sm backdrop-blur dark:border-[#2F2F2F] dark:bg-[#202020]/90 dark:text-[#EDEDEC]"
        >
          <span className="h-3 w-3 animate-spin rounded-full border-[1.5px] border-[#2383E2] border-t-transparent" />
          {t.graphReadingPages(data.total.toLocaleString())}
        </div>
      )}

      {error && (
        <Overlay>
          <p className="rounded-lg border border-[#E9E9E7] bg-[#F7F6F3] px-4 py-2 text-sm text-[#37352F] dark:border-[#2F2F2F] dark:bg-[#202020] dark:text-[#EDEDEC]">
            {t.graphError(error)}
          </p>
          <Link href={langHref(lang, "/")} className="text-sm text-[#2383E2]">
            {t.graphRelogin}
          </Link>
        </Overlay>
      )}

      {empty && (
        <Overlay>
          <p className="text-sm text-[#37352F] dark:text-[#EDEDEC]">{t.graphEmpty}</p>
          <p className="text-xs text-[#91908C]">
            {t.graphEmptyHint}
          </p>
        </Overlay>
      )}

      {!loading && data?.truncated && (
        <div className="absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-full border border-[#E9E9E7] bg-[#F7F6F3] px-4 py-1.5 text-xs text-[#37352F] dark:border-[#2F2F2F] dark:bg-[#202020] dark:text-[#EDEDEC]">
          {t.graphTruncated(data.nodes.length.toLocaleString(), data.total.toLocaleString())}
          <span className="font-semibold text-[#2383E2]">{t.graphTruncatedPro}</span>
        </div>
      )}
    </div>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 [&_a]:pointer-events-auto">
      {children}
    </div>
  );
}
