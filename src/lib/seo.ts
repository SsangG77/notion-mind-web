import type { Metadata } from "next";
import { LANGS, langHref, type Lang } from "./i18n";

export const SITE_URL = "https://notion-mind.com";
export const SITE_NAME = "Notion-mind";

/** 색인 대상 공개 경로 — 접두사 없는 형태로 적는다. sitemap 과 메타데이터가 같은 목록을 쓴다 */
export const PUBLIC_PATHS = [
  "/",
  "/guide",
  "/faq",
  "/pricing",
  "/about",
  "/blog",
  "/blog/notion-api-page-links",
  "/blog/notion-vs-obsidian-graph-view",
  "/blog/notion-relation-property",
  "/blog/how-to-make-mind-map-in-notion",
  "/blog/notion-backlinks",
  "/blog/notion-second-brain",
  "/terms",
  "/privacy",
  "/refund",
] as const;
export type PublicPath = (typeof PUBLIC_PATHS)[number];

interface Meta {
  title: string;
  description: string;
}

// 검색 결과에 그대로 노출되는 문구. 화면 사전(i18n.ts)과 분리 — 쓰임과 길이 제약이 다르다.
const META: Record<Lang, Record<PublicPath, Meta>> = {
  en: {
    "/": {
      title: "Graph view for your Notion workspace",
      description:
        "See every Notion page and database as one connected graph — database membership, subpages and relation properties on a single screen, the way Obsidian graphs notes.",
    },
    "/guide": {
      title: "Guide",
      description:
        "From signing in and connecting Notion to reading the graph, dragging and pinning nodes, the detail panel and the plans.",
    },
    "/faq": {
      title: "Common questions",
      description:
        "Questions about permissions, what the graph shows, large workspaces, pricing, refunds and where your Notion content is stored.",
    },
    "/pricing": {
      title: "Pricing",
      description:
        "Free covers 1,000 pages with ads. Pro removes the ads, stores hidden nodes and pins, and raises the limit — $7 a month or $48 a year, refundable for 14 days.",
    },
    "/about": {
      title: "About",
      description:
        "Who makes Notion-mind, why it exists, how the posts are written and checked, and what the tool does not do.",
    },
    "/blog": {
      title: "Posts",
      description:
        "Step-by-step Notion guides with worked examples, plus notes from building a graph on top of Notion's API.",
    },
    "/blog/notion-api-page-links": {
      title: "Which page links the Notion API gives you, and which it doesn't",
      description:
        "Notes from building a graph of a Notion workspace: where membership, subpages and relations sit in the API response, why mentions cost a request per page, and what broke when we drew it.",
    },
    "/blog/notion-vs-obsidian-graph-view": {
      title: "Notion vs Obsidian: the graph view gap",
      description:
        "Only Obsidian has a graph view; Notion does not. What that screen actually shows, why the choice splits on it, and how to get the same picture of a Notion workspace without moving.",
    },
    "/blog/notion-relation-property": {
      title: "Notion relation property vs rollup: what each one shows",
      description:
        "A relation ties pages together; a rollup walks across the tie and brings a value back. One-way vs two-way, where people get stuck, and the one thing neither property can show.",
    },
    "/blog/how-to-make-mind-map-in-notion": {
      title: "How to make a mind map in Notion",
      description:
        "Notion has no mind map view, but there are three ways to build one: toggles, an embedded Miro, Whimsical or Excalidraw board, or a linked database. Steps and limits for each.",
    },
    "/blog/notion-backlinks": {
      title: "Notion backlinks: where they show, and why they sometimes don't",
      description:
        "Backlinks list the pages that point at the one you are on, above the title. The three reasons one is missing — nothing links yet, it is a relation, or permissions — and the one thing the list cannot show.",
    },
    "/blog/notion-second-brain": {
      title: "Notion second brain: where it stalls a few months in",
      description:
        "A second brain in Notion builds fine and stalls later, when you can no longer see what is tied to what. Why PARA does not solve that, the three symptoms, and how to see the links you already have.",
    },
    "/terms": { title: "Terms of Service", description: "The terms that apply to using Notion-mind, including subscriptions, cancellation and the 14-day refund window." },
    "/privacy": { title: "Privacy Notice", description: "What Notion-mind reads from your workspace, what it stores, who processes it and the rights you have over it." },
    "/refund": { title: "Refund Policy", description: "Payments, including renewals, are fully refundable within 14 days, no reason required." },
  },
  ko: {
    "/": {
      title: "노션 워크스페이스를 그래프로 보기",
      description:
        "노션의 페이지와 데이터베이스를 하나의 연결된 그래프로 봅니다. 소속 관계, 하위 페이지, 관계형 속성을 한 화면에 — 옵시디언이 노트를 그리는 방식 그대로.",
    },
    "/guide": {
      title: "사용 가이드",
      description: "구글 로그인과 노션 연결부터 그래프 읽는 법, 노드 드래그와 핀 고정, 상세 패널, 요금제까지.",
    },
    "/faq": {
      title: "자주 묻는 질문",
      description: "권한, 그래프에 보이는 것, 큰 워크스페이스, 요금과 환불, 노션 내용이 어디에 저장되는지에 대한 답.",
    },
    "/pricing": {
      title: "요금제",
      description:
        "Free 는 1,000개 페이지까지 광고와 함께. Pro 는 광고를 없애고 숨김과 핀을 저장하며 상한을 올립니다 — 월 $7 또는 연 $48, 14일 전액 환불.",
    },
    "/about": {
      title: "소개",
      description: "Notion-mind 를 누가 왜 만드는지, 글은 어떻게 쓰고 확인하는지, 이 도구가 하지 않는 일은 무엇인지.",
    },
    "/blog": {
      title: "게시글",
      description: "예시를 끝까지 따라가는 노션 단계별 가이드와, 노션 API 로 그래프를 만들며 알게 된 것.",
    },
    "/blog/notion-api-page-links": {
      title: "노션 API 가 알려 주는 페이지 연결, 안 알려 주는 연결",
      description:
        "노션 워크스페이스를 그래프로 그리며 적어 둔 기록. 소속, 하위 페이지, 관계형이 응답 어디에 있는지, 멘션은 왜 페이지마다 요청이 드는지, 그려 보니 무엇이 깨졌는지.",
    },
    "/blog/notion-vs-obsidian-graph-view": {
      title: "노션 vs 옵시디언, 그래프뷰 차이",
      description:
        "그래프뷰는 옵시디언에만 있고 노션에는 없습니다. 그 화면이 실제로 보여 주는 것, 선택이 갈리는 지점, 노션을 옮기지 않고 같은 그림을 보는 방법.",
    },
    "/blog/notion-relation-property": {
      title: "노션 관계형 속성, 롤업과 뭐가 다른가요?",
      description:
        "관계형은 페이지를 잇고 롤업은 그 연결을 건너가 값을 가져옵니다. 한 방향과 양방향의 차이, 헷갈리는 지점, 두 속성 다 못 보여 주는 한 가지.",
    },
    "/blog/how-to-make-mind-map-in-notion": {
      title: "노션에서 마인드맵 만드는 법",
      description:
        "노션에는 마인드맵 보기가 없지만 만드는 방법은 세 가지입니다. 토글, Miro, Whimsical, Excalidraw 보드 임베드, 관계형으로 잇는 데이터베이스. 각각의 순서와 한계를 정리했습니다.",
    },
    "/blog/notion-backlinks": {
      title: "노션 백링크, 어디서 보고 왜 안 보이나",
      description:
        "백링크는 이 페이지를 가리키는 페이지 목록이고 제목 위에 뜹니다. 안 보이는 이유 셋 — 아직 링크가 없음, 관계형임, 권한 — 과 그 목록이 못 보여 주는 한 가지.",
    },
    "/blog/notion-second-brain": {
      title: "노션 세컨드 브레인, 몇 달 뒤에 막히는 지점",
      description:
        "노션 세컨드 브레인은 잘 만들어지고 몇 달 뒤에 막힙니다. 무엇이 무엇과 엮였는지 안 보이기 때문. PARA 로 안 풀리는 이유, 세 가지 증상, 이미 있는 연결을 보는 방법.",
    },
    "/terms": { title: "이용약관", description: "Notion-mind 이용에 적용되는 약관. 구독과 해지, 14일 환불 기간을 포함합니다." },
    "/privacy": { title: "개인정보 처리방침", description: "Notion-mind 가 워크스페이스에서 읽는 것, 저장하는 것, 처리를 맡기는 곳과 이용자의 권리." },
    "/refund": { title: "환불정책", description: "갱신 결제를 포함해 결제 후 14일 안에는 이유를 묻지 않고 전액 환불합니다." },
  },
};

/**
 * 글 목록에 나오는 순서 — 새 글은 맨 앞에 넣는다. date 는 공개일, updated 는 내용을 마지막으로 고친 날.
 * 두 값은 화면, 구조화 데이터, 사이트맵이 같이 쓴다. 오타만 고쳤으면 updated 를 건드리지 않는다.
 */
export const BLOG_POSTS = [
  { path: "/blog/notion-api-page-links", date: "2026-12-27", updated: "2026-12-27" },
  { path: "/blog/notion-second-brain", date: "2026-11-05", updated: "2026-12-27" },
  { path: "/blog/notion-backlinks", date: "2026-11-04", updated: "2026-12-27" },
  { path: "/blog/how-to-make-mind-map-in-notion", date: "2026-11-04", updated: "2026-12-27" },
  { path: "/blog/notion-relation-property", date: "2026-11-03", updated: "2026-12-27" },
  { path: "/blog/notion-vs-obsidian-graph-view", date: "2026-11-01", updated: "2026-12-27" },
] as const satisfies
  readonly { path: PublicPath; date: string; updated: string }[];

export type PostPath = (typeof BLOG_POSTS)[number]["path"];

/** 글쓴이 — 이용약관에 이미 공개한 운영자 이름과 같다 */
export const AUTHOR: Record<Lang, string> = { en: "Sangjin Cha", ko: "차상진" };

const formatDate = (lang: Lang, iso: string) =>
  new Intl.DateTimeFormat(lang === "ko" ? "ko-KR" : "en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));

const findPost = (path: PublicPath) => BLOG_POSTS.find((p) => p.path === path);

/** 글 공개일과 수정일 — 화면에 쓰는 형식으로. 목록과 글 본문이 같은 값을 쓴다 */
export function postDates(lang: Lang, path: PostPath) {
  const post = findPost(path)!;
  return { published: formatDate(lang, post.date), updated: formatDate(lang, post.updated) };
}

/** 사이트맵 lastmod — 글은 실제로 고친 날, 나머지는 undefined(배포 시각을 쓴다) */
export const postUpdatedAt = (path: PublicPath) => findPost(path)?.updated;

/** 목록 화면이 제목과 요약을 가져다 쓴다 — 검색 결과와 같은 문구를 쓰려고 한 곳에 둔다 */
export const metaOf = (lang: Lang, path: PublicPath): Meta => META[lang][path];

/**
 * 한 페이지의 메타데이터 — 제목, 설명, 자기 참조 canonical, 언어 대체 주소.
 * 구글은 언어마다 주소가 따로 있고 서로를 가리킬 것을 요구하므로 두 언어와 x-default 를 함께 적는다.
 */
export function pageMeta(lang: Lang, path: PublicPath): Metadata {
  const m = META[lang][path];
  const languages = Object.fromEntries([
    ...LANGS.map((l) => [l, langHref(l, path)]),
    ["x-default", path],
  ]) as Record<string, string>;
  return {
    title: path === "/" ? { absolute: `${m.title} — ${SITE_NAME}` } : m.title,
    description: m.description,
    alternates: { canonical: langHref(lang, path), languages },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: lang === "ko" ? "ko_KR" : "en_US",
      url: langHref(lang, path),
      title: `${m.title} — ${SITE_NAME}`,
      description: m.description,
    },
    twitter: { card: "summary_large_image", title: `${m.title} — ${SITE_NAME}`, description: m.description },
  };
}

/** 사이트 운영자 — 검색 결과에서 같은 주체임을 묶어 준다 */
export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  email: "sangjincha719@gmail.com",
} as const;

/**
 * 문서 안쪽 페이지의 위치 — 검색 결과 경로 표시.
 * 글(`/blog/...`)은 목록을 중간에 끼운다 — 주소 계층과 표시가 어긋나면 안 된다.
 */
export function breadcrumbJsonLd(lang: Lang, path: PublicPath) {
  const trail: PublicPath[] = path.startsWith("/blog/") ? ["/blog", path] : [path];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}${langHref(lang, "/")}` },
      ...trail.map((p, i) => ({
        "@type": "ListItem",
        position: i + 2,
        name: META[lang][p].title,
        item: `${SITE_URL}${langHref(lang, p)}`,
      })),
    ],
  };
}

/** 글 구조화 데이터 — 누가 언제 썼는지를 검색 쪽에 알린다. 글쓴이 주소는 소개 페이지다 */
export function blogPostingJsonLd(lang: Lang, path: PostPath) {
  const post = findPost(path)!;
  const url = `${SITE_URL}${langHref(lang, path)}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: META[lang][path].title,
    description: META[lang][path].description,
    inLanguage: lang,
    datePublished: post.date,
    dateModified: post.updated,
    mainEntityOfPage: url,
    image: `${url}/opengraph-image`,
    author: { "@type": "Person", name: AUTHOR[lang], url: `${SITE_URL}${langHref(lang, "/about")}` },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };
}
