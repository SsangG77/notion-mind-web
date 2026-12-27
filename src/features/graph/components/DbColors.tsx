"use client";

import { useEffect } from "react";
import { useSigma } from "@react-sigma/core";
import { setNodeColors } from "../drawNode";
import { getDbColorsOn, nodeColors, subscribeDbColors } from "../lib/dbColors";

/** DB별 색 구분을 켜고 끄거나 노드가 새로 들어오면(점진 로딩, 재동기화) 색을 다시 정한다 */
export default function DbColors() {
  const sigma = useSigma();
  useEffect(() => {
    const graph = sigma.getGraph();
    let timer: ReturnType<typeof setTimeout> | null = null;
    // 배치 하나에 노드가 100개씩 들어오므로 한 번에 묶어 계산한다
    const schedule = () => {
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        setNodeColors(getDbColorsOn() ? nodeColors(graph) : null);
        sigma.refresh({ skipIndexation: true });
      }, 0);
    };
    const onGraph = () => {
      if (getDbColorsOn()) schedule();
    };
    const unsub = subscribeDbColors(schedule);
    graph.on("nodeAdded", onGraph);
    graph.on("edgeAdded", onGraph);
    onGraph();
    return () => {
      unsub();
      graph.off("nodeAdded", onGraph);
      graph.off("edgeAdded", onGraph);
      if (timer) clearTimeout(timer);
      setNodeColors(null);
    };
  }, [sigma]);
  return null;
}
