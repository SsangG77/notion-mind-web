"use client";

import { Component, type ComponentProps, type ReactNode, useState } from "react";
import dynamic from "next/dynamic";
import { canUseWebGL } from "../lib/webgl";
import GraphUnavailable from "./GraphUnavailable";

const GraphView = dynamic(() => import("./GraphView"), { ssr: false });

/** 그래프 안에서 난 오류가 페이지 전체를 오류 화면으로 바꾸지 않게 이 자리에서 멈춘다 */
class GraphBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <GraphUnavailable /> : this.props.children;
  }
}

/** 그릴 수 있는 브라우저에서만 sigma 를 불러온다. 이 컴포넌트는 브라우저에서만 렌더된다(GraphViewClient) */
export default function GraphGate(props: ComponentProps<typeof GraphView>) {
  const [ok] = useState(canUseWebGL);
  if (!ok) return <GraphUnavailable />;
  return (
    <GraphBoundary>
      <GraphView {...props} />
    </GraphBoundary>
  );
}
