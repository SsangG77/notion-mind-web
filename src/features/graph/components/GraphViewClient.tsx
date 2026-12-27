"use client";

import dynamic from "next/dynamic";

// sigma는 WebGL 전제 — 서버 모듈 평가 시 WebGL2RenderingContext 미정의로 죽음. 브라우저에서만 로드.
// 브라우저인데 WebGL 이 없는 경우는 GraphGate 가 거른다. 그래프를 띄우는 곳은 전부 이 파일을 거칠 것
const GraphView = dynamic(() => import("./GraphGate"), { ssr: false });

export default GraphView;
