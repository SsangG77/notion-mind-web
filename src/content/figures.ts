import type { Lang } from "@/lib/i18n";

/** 글에 넣는 그림의 글자 — 그림은 한 벌이고 언어만 갈린다. 본문 예시와 같은 이름을 쓴다 */
export const FIGURES = {
  en: {
    habit: {
      caption: "The sample map all three methods below build.",
      center: "Build better habits",
      branches: [
        { name: "Books", leaves: ["Atomic Habits", "The Power of Habit"] },
        { name: "Questions", leaves: ["Why do streaks break?", "What makes a habit stick?"] },
        { name: "Experiments", leaves: ["Morning walk", "No phone before 9am"] },
        { name: "Notes", leaves: ["Quotes worth keeping", "Summary after each book"] },
      ],
    },
    trail: {
      caption: "Arrows are the mentions you type. The count under each page is what Notion adds on its own.",
      weekly: "Weekly review",
      book: "Atomic Habits",
      next: "Deep Work",
      hub1: "Habits",
      hub2: "Productivity",
      none: "no backlinks",
      from: (page: string) => `1 backlink: ${page}`,
    },
    para: {
      caption: "Three databases. Dashed lines are relation properties, each visible from both ends.",
      notesProps: "Type, Processed",
      projectsProps: "Status, Date",
      areasProps: "no end date",
      self: "Related notes",
    },
    reading: {
      caption: "The same three links around one book, in each app.",
      left: "Obsidian: one local graph",
      right: "Notion: three separate places",
      book: "Thinking in Systems",
      topics: ["Systems", "Decision making"],
      weekly: "Weekly notes",
      places: [
        ["Topics property on the book", "Systems, Decision making"],
        ["Books property on each topic", "Thinking in Systems"],
        ["Backlinks above the title", "1 backlink: Weekly notes"],
      ],
    },
  },
  ko: {
    habit: {
      caption: "아래 세 방법이 똑같이 만드는 예시 지도입니다.",
      center: "더 좋은 습관 만들기",
      branches: [
        { name: "책", leaves: ["아주 작은 습관의 힘", "습관의 힘"] },
        { name: "질문", leaves: ["연속 기록은 왜 끊길까?", "무엇이 습관을 붙잡을까?"] },
        { name: "실험", leaves: ["아침 산책", "9시 전 휴대폰 안 보기"] },
        { name: "메모", leaves: ["남겨 둘 문장", "책마다 쓰는 요약"] },
      ],
    },
    trail: {
      caption: "화살표는 직접 적은 멘션이고, 페이지 아래 개수는 노션이 알아서 붙이는 백링크입니다.",
      weekly: "주간 회고",
      book: "아주 작은 습관의 힘",
      next: "딥 워크",
      hub1: "습관",
      hub2: "생산성",
      none: "백링크 없음",
      from: (page: string) => `백링크 1개: ${page}`,
    },
    para: {
      caption: "데이터베이스 세 개. 점선은 관계형 속성이고 양쪽에서 모두 보입니다.",
      notesProps: "Type, Processed",
      projectsProps: "Status, Date",
      areasProps: "끝나는 날 없음",
      self: "Related notes",
    },
    reading: {
      caption: "책 한 권에 걸린 같은 연결 세 개가 두 앱에서 보이는 모습입니다.",
      left: "옵시디언: 로컬 그래프 하나",
      right: "노션: 떨어진 자리 세 곳",
      book: "Thinking in Systems",
      topics: ["시스템", "의사결정"],
      weekly: "주간 메모",
      places: [
        ["책 페이지의 주제 속성", "시스템, 의사결정"],
        ["각 주제 페이지의 책 속성", "Thinking in Systems"],
        ["제목 위 백링크", "백링크 1개: 주간 메모"],
      ],
    },
  },
} satisfies Record<Lang, unknown>;
