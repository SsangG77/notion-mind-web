import type { NextConfig } from "next";
import createMDX from "@next/mdx";

// 정식 주소는 notion-mind.com 하나. www와 옛 vercel.app 주소는 영구 리디렉션으로 모아
// 노션 OAuth 콜백·쿠키·검색 노출이 한 호스트에만 쌓이게 한다.
const CANONICAL_HOST = "notion-mind.com";
const ALIAS_HOSTS = ["www.notion-mind.com", "notion-mind-web.vercel.app"];

// 약관·개인정보처리방침은 MDX 문서(src/content/legal). 플러그인은 Turbopack 직렬화 때문에 문자열로 지정
const withMDX = createMDX({
  options: { remarkPlugins: [["remark-gfm"]] },
});

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "js", "jsx", "md", "mdx"],
  async redirects() {
    return [
      ...ALIAS_HOSTS.map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host }],
        destination: `https://${CANONICAL_HOST}/:path*`,
        permanent: true,
      })),
      // 영문 법률 문서가 /eu 에서 루트로 옮겨졌다. 옛 주소는 영구 리디렉션으로 보낸다
      // (결제사 심사에 제출한 주소라 끊기면 안 된다)
      { source: "/eu/privacy", destination: "/privacy", permanent: true },
      { source: "/eu/terms", destination: "/terms", permanent: true },
      { source: "/eu/refund", destination: "/refund", permanent: true },
      // 예시 화면은 홈 안으로 합쳤다(같은 내용을 두 주소가 나눠 갖고 있었다). 옛 주소는 홈으로.
      // 도착지에 #demo 를 붙이지 않는다 — Search Console 에 "리디렉션 오류"가 떠서 뗐다(2026-11-12 알림)
      { source: "/demo", destination: "/", permanent: true },
      { source: "/ko/demo", destination: "/ko", permanent: true },
      // 주제가 겹치던 짧은 글 셋을 비슷한 글에 합쳤다(애드센스 "가치가 별로 없는 콘텐츠" 대응).
      // 사이트맵, 레딧에 쓴 주소라 끊지 않고 합친 글로 보낸다
      ...[
        ["notion-mind-map", "how-to-make-mind-map-in-notion"],
        ["notion-graph-view", "notion-vs-obsidian-graph-view"],
        ["notion-knowledge-graph", "notion-second-brain"],
      ].flatMap(([from, to]) => [
        { source: `/blog/${from}`, destination: `/blog/${to}`, permanent: true },
        { source: `/ko/blog/${from}`, destination: `/ko/blog/${to}`, permanent: true },
      ]),
    ];
  },
};

export default withMDX(nextConfig);
