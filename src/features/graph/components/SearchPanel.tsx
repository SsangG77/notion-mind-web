"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useSigma } from "@react-sigma/core";
import { BLOCK, BLOCK_PRESS } from "@/components/blockStyle";
import { useT } from "@/features/i18n/LangProvider";
import { orphanCount } from "../lib/graphFilter";
import {
  getDbColorsOn,
  getDbColorsOnServer,
  setDbColorsOn,
  subscribeDbColors,
} from "../lib/dbColors";
import { getFilter, getFilterServer, setFilter, subscribeFilter } from "../lib/filterStore";

/** 검색 + 필터 통합 바 — 하나의 노드 블록 안에서 구분선으로 분리 */
export default function SearchPanel() {
  const t = useT();
  const sigma = useSigma();
  const [q, setQ] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const filter = useSyncExternalStore(subscribeFilter, getFilter, getFilterServer);
  const dbColors = useSyncExternalStore(subscribeDbColors, getDbColorsOn, getDbColorsOnServer);

  // 패널을 열 때 몇 개가 남는지 미리 보여준다 — 켜 봐야 아는 건 불친절하다
  const counts = useMemo(() => {
    const graph = sigma.getGraph();
    const dbs: string[] = [];
    let pages = 0;
    if (filterOpen) {
      graph.forEachNode((id, a) => {
        if (a.nodeType === "database") dbs.push(id);
        else pages++;
      });
    }
    return { dbs, pages };
  }, [filterOpen, sigma]);

  // 첫 화면 칩의 고아 수 — 점진 로딩 중에도 따라 늘어야 하므로 그래프 변경마다 묶어서 다시 센다
  const [orphans, setOrphans] = useState(0);
  useEffect(() => {
    const graph = sigma.getGraph();
    let timer: ReturnType<typeof setTimeout> | null = null;
    const recount = () => {
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        setOrphans(orphanCount(graph));
      }, 200);
    };
    const events = ["nodeAdded", "nodeDropped", "edgeAdded", "edgeDropped", "cleared"] as const;
    events.forEach((e) => graph.on(e, recount));
    recount();
    return () => {
      events.forEach((e) => graph.off(e, recount));
      if (timer) clearTimeout(timer);
    };
  }, [sigma]);

  const allCollapsed =
    counts.dbs.length > 0 && counts.dbs.every((id) => filter.collapsed.has(id));
  const fmt = (n: number) => t.filterOrphansCount(n.toLocaleString());

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return [];
    const graph = sigma.getGraph();
    const out: Array<{ id: string; label: string; isDb: boolean }> = [];
    graph.forEachNode((id, a) => {
      if (out.length >= 8 || a.hidden) return;
      const label = (a.label as string) ?? "";
      if (label.toLowerCase().includes(query)) {
        out.push({ id, label, isDb: a.nodeType === "database" });
      }
    });
    return out;
  }, [q, sigma]);

  const jump = (id: string) => {
    const graph = sigma.getGraph();
    const d = sigma.getNodeDisplayData(id);
    if (d) sigma.getCamera().animate({ x: d.x, y: d.y, ratio: 1 }, { duration: 500 });
    graph.setNodeAttribute(id, "highlighted", true);
    setTimeout(() => {
      if (graph.hasNode(id)) graph.removeNodeAttribute(id, "highlighted");
      sigma.refresh({ skipIndexation: true });
    }, 1600);
    setQ("");
  };

  return (
    // 좁은 화면에서는 줄어들어야 한다 — 고정 폭이면 휴대폰에서 가로 스크롤이 생긴다
    <div className="relative w-full max-w-72 min-w-0">
      <div className={`${BLOCK} flex h-9 items-center overflow-hidden`}>
        <input
          data-testid="graph_search_input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-[#91908C]"
        />
        <span className="h-5 w-px shrink-0 bg-[#E9E9E7] dark:bg-[#2F2F2F]" />
        <button
          data-testid="filter_button"
          title={t.filter}
          onClick={() => setFilterOpen((v) => !v)}
          className={`${BLOCK_PRESS} flex h-9 w-9 shrink-0 items-center justify-center hover:bg-[#F4F3EF] dark:hover:bg-[#35342F]`}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
            <path
              d="M1 2h12L8.5 7.5V12l-3-1.5V7.5L1 2Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* 그래프의 실제 쓰임은 "안 엮인 것 찾기" — 필터 패널 안에 묻어 두지 않고 첫 화면에 꺼내 둔다 */}
      {(orphans > 0 || filter.orphansOnly) && (
        <button
          data-testid="orphan_chip"
          aria-pressed={filter.orphansOnly}
          title={t.filterOrphansHint}
          onClick={() => setFilter({ orphansOnly: !filter.orphansOnly })}
          className={`${BLOCK} ${BLOCK_PRESS} mt-2 px-3 py-1.5 text-xs ${filter.orphansOnly ? "!bg-[#2383E2] text-white" : "hover:bg-[#F4F3EF] dark:hover:bg-[#35342F]"}`}
        >
          {t.orphanChip(orphans.toLocaleString())}
        </button>
      )}

      {results.length > 0 && (
        <ul className={`${BLOCK} absolute left-0 top-11 w-full overflow-hidden py-1 text-sm`}>
          {results.map((r) => (
            <li key={r.id}>
              <button
                className="block w-full truncate px-3 py-1.5 text-left hover:bg-[#F4F3EF] dark:hover:bg-[#35342F]"
                onClick={() => jump(r.id)}
              >
                {r.isDb ? "🗄 " : ""}
                {r.label}
              </button>
            </li>
          ))}
        </ul>
      )}

      {filterOpen && (
        <div
          data-testid="filter_panel"
          className={`${BLOCK} absolute right-0 top-11 w-60 px-3 py-2 text-sm`}
        >
          <ToggleRow
            testId="filter_databases_toggle"
            label={t.filterDatabases}
            count={fmt(counts.dbs.length)}
            on={filter.showDb}
            onToggle={() => setFilter({ showDb: !filter.showDb })}
          />
          <ToggleRow
            testId="filter_pages_toggle"
            label={t.filterPages}
            count={fmt(counts.pages)}
            on={filter.showPage}
            onToggle={() => setFilter({ showPage: !filter.showPage })}
          />
          <ToggleRow
            testId="filter_orphans_toggle"
            label={t.filterOrphans}
            hint={t.filterOrphansHint}
            count={fmt(orphans)}
            on={filter.orphansOnly}
            onToggle={() => setFilter({ orphansOnly: !filter.orphansOnly })}
          />
          <ToggleRow
            testId="filter_hierarchy_toggle"
            label={t.filterHierarchy}
            hint={t.filterHierarchyHint}
            on={filter.showHierarchy}
            onToggle={() => setFilter({ showHierarchy: !filter.showHierarchy })}
          />
          <ToggleRow
            testId="filter_collapse_all_toggle"
            label={t.filterCollapseAll}
            hint={t.filterCollapseAllHint}
            on={allCollapsed}
            onToggle={() =>
              setFilter({ collapsed: allCollapsed ? new Set() : new Set(counts.dbs) })
            }
          />
          <ToggleRow
            testId="filter_db_colors_toggle"
            label={t.dbColors}
            hint={t.dbColorsHint}
            on={dbColors}
            onToggle={() => setDbColorsOn(!dbColors)}
          />
        </div>
      )}
    </div>
  );
}

function ToggleRow({
  testId,
  label,
  hint,
  count,
  on,
  onToggle,
}: {
  testId: string;
  label: string;
  hint?: string;
  count?: string;
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      data-testid={testId}
      onClick={onToggle}
      aria-pressed={on}
      className="flex w-full items-center justify-between gap-2 py-1.5 text-left"
    >
      <span>
        {label}
        {hint && <span className="mt-0.5 block text-[10px] text-[#91908C]">{hint}</span>}
      </span>
      <span className="flex shrink-0 items-center gap-2">
        {count && <span className="text-[11px] text-[#91908C]">{count}</span>}
        <span
          className={`relative h-[18px] w-[34px] shrink-0 rounded-full ${on ? "bg-[#2383E2]" : "bg-[#E9E9E7] dark:bg-black"}`}
        >
          <span
            className={`absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white shadow ${on ? "left-[18px]" : "left-[2px]"}`}
          />
        </span>
      </span>
    </button>
  );
}
