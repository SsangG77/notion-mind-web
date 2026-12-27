// 화면 문구 사전. 서버와 클라이언트 양쪽에서 쓰므로 next/headers 같은 서버 전용 모듈을 import 하지 않는다.
// 언어는 주소가 정한다 — 접두사가 없으면 영어, /ko/* 면 한국어. middleware 가 읽어 헤더로 넘기고
// 서버 컴포넌트는 currentLang(), 클라이언트는 LangProvider 로 받는다.
// trade-off: 영어를 루트에 둬서 기존 주소가 전부 살아남는다. 대신 두 언어가 대칭이 아니다.
export type Lang = "ko" | "en";

export const LANG_COOKIE = "nm_lang";
/** 한국어 주소 접두사 — 영어는 접두사 없음(루트) */
export const LANG_PREFIX = "/ko";
/** middleware 가 주소에서 읽은 언어를 서버 컴포넌트로 넘기는 요청 헤더 */
export const LANG_HEADER = "x-nm-lang";
export const LANGS: readonly Lang[] = ["ko", "en"];
export const LANG_LABEL: Record<Lang, string> = { ko: "한국어", en: "English" };

/** 접두사도 표시도 없으면 영어 — 루트가 영어이므로 기본값이 en 이다 */
export function pickLang(value: string | null | undefined): Lang {
  return value === "ko" ? "ko" : "en";
}

/** 브라우저 언어로 첫 기본값 결정 — 쿠키가 아직 없을 때만 */
export function langFromNavigator(navigatorLanguage: string | undefined): Lang {
  return navigatorLanguage?.toLowerCase().startsWith("ko") ? "ko" : "en";
}

const ko = {
  // 공통
  close: "닫기",
  free: "Free",
  pro: "Pro",

  // 그래프 화면
  graphLoading: "워크스페이스를 읽는 중…",
  graphLoadingHint: "페이지가 많으면 시간이 걸립니다",
  graphReadingPages: (n: string) => `페이지 ${n}개 읽는 중…`,
  graphError: (e: string) => `그래프를 불러오지 못했습니다: ${e}`,
  graphRelogin: "다시 로그인",
  graphUnavailable: "이 브라우저에서는 그래프를 표시할 수 없습니다",
  graphUnavailableHint: "브라우저 설정에서 하드웨어 가속(WebGL)을 켜거나 다른 브라우저로 열어 주세요",
  graphEmpty: "표시할 페이지가 없습니다",
  graphEmptyHint: "노션 연결 설정에서 공유한 페이지가 있는지 확인하세요",
  graphTruncated: (shown: string, total: string) => `${shown} / ${total} 표시 중 — `,
  graphTruncatedPro: "전체는 Pro",

  // 상단 좌측
  searchPlaceholder: "페이지 검색",
  filter: "필터",
  comingSoon: "준비 중",
  settings: "설정",

  // 페이지 수 박스
  pageCountSuffix: (limit: string) => ` / ${limit} 페이지`,
  pageCountPages: " 페이지",
  unlimited: "무제한",
  seeAllWithPro: "Pro로 전체 보기",
  viewPlans: "요금제 보기",

  // 테마, 줌
  lightMode: "라이트 모드",
  darkMode: "다크 모드",
  zoom: "줌",
  zoomReset: "기본 배율 (100%)",

  // 노드 호버 메뉴, 숨김
  hideNode: "숨기기",
  unpin: "핀 해제",
  pin: "핀 고정",
  hiddenShowAll: (n: number) => `숨긴 노드 ${n}개, 모두 표시`,
  hiddenListOpen: "숨긴 목록 보기",
  hiddenListClose: "숨긴 목록 닫기",
  hiddenPanelTitle: (n: number) => `숨긴 노드 ${n}개`,
  hiddenPanelEmpty: "숨긴 노드가 없습니다",
  show: "표시",
  showAll: "모두 표시",

  // 노드 상세 패널
  database: "데이터베이스",
  page: "페이지",
  detailParent: "소속",
  detailLoading: "상세를 불러오는 중…",
  detailError: (e: string) => `불러오지 못했습니다: ${e}`,
  detailProperties: "속성",
  detailLastEdited: "마지막 수정",
  detailRelations: (n: number) => `관계형 연결 ${n}`,
  detailChildren: (n: number) => `하위 ${n}`,
  detailBody: "본문",
  detailMore: "…이어지는 내용은 노션에서",
  openInNotion: "노션에서 열기 ↗",
  untitled: "무제",
  unnamedPerson: "사용자",
  relationCount: (n: number) => `${n}개 연결`,
  propDescription: "설명",
  propSchema: "속성",
  adSlot: "AD — 광고 영역 (Free)",
  adLabel: "Advertisement",

  // 설정 패널
  plan: "요금제",
  manageSubscription: "구독 관리",
  manageSubscriptionHint: "해지, 결제 수단 변경, 영수증",
  inviteFriend: "친구 초대",
  inviteHint: (n: number) => `친구가 가입하면 둘 다 노드 ${n}개 추가`,
  inviteProgress: (n: number, max: number, bonus: string) => `${n}/${max}명 초대, 노드 +${bonus}개`,
  inviteCopy: "링크 복사",
  inviteCopied: "복사됨",
  connectedPages: "연결된 페이지",
  connectedPagesHint: "그래프에 넣을 페이지·DB를 다시 고름",
  change: "변경",
  manualSync: "수동 동기화",
  lastSync: (time: string) => `마지막 ${time}`,
  syncing: "동기화 중…",
  syncNow: "↻ 동기화",
  removeAds: "광고 제거",
  autoSync: "자동 동기화",
  demo: "예시 보기",
  demoWorkspace: "예시 워크스페이스",
  seeWhatItDoes: "어떤 도구인지 보기 ↓",
  demoHeading: "로그인하지 않고 만져 보기",
  demoLead: "아래는 작은 제품 팀이 쓰는 모양의 예시 워크스페이스입니다. 끌고, 확대하고, 노드를 열어 보는 것까지 자기 워크스페이스에서와 똑같이 됩니다.",
  exportImage: "이미지 내보내기",
  filterOrphans: "연결 없는 노드만",
  filterOrphansHint: "관계형으로 아무 데도 안 엮인 것",
  filterOrphansCount: (n: string) => `${n}개`,
  filterDatabases: "데이터베이스",
  filterPages: "페이지",
  filterHierarchy: "소속선",
  filterHierarchyHint: "끄면 관계형 점선만 남음",
  filterCollapseAll: "DB 모두 접기",
  filterCollapseAllHint: "DB 안의 페이지를 감춤",
  dbColors: "DB별 색 구분",
  dbColorsHint: "DB와 그 안의 페이지를 같은 색으로",
  collapseDb: "접기",
  expandDb: (n: string) => `펼치기 ${n}개`,
  focusLinked: "엮인 것만",
  focusShowing: (title: string) => `엮인 것만 보는 중: ${title}`,
  focusDepth1: "1단계",
  focusDepth2: "2단계",
  focusClear: "전체 보기",
  orphanChip: (n: string) => `연결 없는 노드 ${n}개`,
  exportPng: "PNG 저장",
  exporting: "저장 중…",
  exportFailed: "저장하지 못했습니다",
  language: "언어",
  devMode: "개발 모드",
  devModeHint: "구독과 무관하게 화면을 바꿔 봄",
  turnOff: "끄기",
  logout: "로그아웃",
  logoutConfirm: "로그아웃할까요?",
  legend: "그래프 범례",
  legendHierarchy: "소속 (DB 안 페이지, 페이지 안 페이지와 DB)",
  legendRelation: "관계형(relation)",
  legendHover: "호버한 노드의 연결",
  terms: "이용약관",
  privacy: "개인정보 처리방침",
  policyNotice: (day: string) => `${day}부터 약관과 개인정보 처리방침이 바뀝니다. 친구 초대, 회원 탈퇴 내용이 추가됩니다`,
  policyCurrentNote: (day: string) => `지금 적용 중인 판입니다. ${day}부터 새 판이 적용됩니다.`,
  policyNextNote: (day: string) => `${day}부터 적용될 판입니다.`,
  policySeeNext: "새 판 미리 보기",
  policySeeCurrent: "지금 적용 중인 판 보기",
  refund: "환불정책",

  // 페이월
  paywallTitle: "Pro로 업그레이드",
  paywallSubtitle: "이 기능은 Pro 요금제에서 제공됩니다",
  paywallCta: (price: number) => `월 $${price} 부터 — 요금제 보기`,
  later: "나중에",
  paywallBenefits: [
    "노드 무제한 (Free는 1,000개)",
    "핀, 숨김 영구 저장",
    "자동 동기화",
    "이미지 내보내기",
    "광고 제거",
  ],

  // 요금제 화면
  backToGraph: "← 그래프로",
  pricingTitle: "요금제",
  pricingSubtitle: "워크스페이스 전체를 제한 없이 펼쳐보세요",
  monthly: "월간",
  yearly: "연간",
  discountOff: (pct: number) => `${pct}% 할인`,
  currentPlan: "현재 사용 중",
  recommended: "추천",
  perMonth: " / 월",
  perYear: " / 년",
  billedYearly: (total: string) => `연 $${total} 한 번에 결제`,
  billedMonthly: "매월 자동 갱신, 언제든 해지",
  taxIncluded: ", 부가세 포함",
  yearlySaving: (saving: number) => `월 결제보다 연 $${saving} 절약`,
  subscribePro: "Pro 구독하기",
  checkoutLoading: "결제 모듈 로딩…",
  checkoutConfirming: "결제 확인 중…",
  loginToSubscribe: "Google로 로그인 후 구독",
  refundNote: "결제 후 14일 이내 전액 환불, ",
  // 인증샷 이벤트 체험 코드 (설정 패널과 요금제 화면)
  redeemTitle: "이벤트 코드",
  redeemHint: "코드를 받으셨다면 입력해 주세요",
  redeemPlaceholder: "NM1030",
  redeemButton: "적용",
  redeemApplying: "확인 중…",
  redeemOk: (until: string) => `Pro 적용됨, ${until}까지`,
  redeemInvalid: "없는 코드입니다",
  redeemClosed: "이벤트가 끝났습니다",
  redeemAlreadyJoined: "이미 이벤트에 참여한 계정이나 워크스페이스입니다",
  redeemAlreadyPro: "이미 Pro를 구독하고 있습니다",
  redeemNoLogin: "먼저 로그인하고 Notion을 연결해 주세요",
  redeemError: "지금은 확인할 수 없습니다. 잠시 뒤 다시 시도해 주세요",
  promoPro: (until: string) => `Pro 체험, ${until}까지`,
  trialStart: "3일 무료로 Pro 써 보기",
  trialHint: "카드 등록 없음, 끝나면 자동으로 Free",
  trialUsed: "이미 체험한 계정이나 워크스페이스입니다",
  promoProHint: "기간이 끝나면 자동으로 Free로 돌아갑니다",
  freeFeatures: [
    "노드 1,000개 (최근 수정순)",
    "그래프 전 기능 (관계형 포함)",
    "수동 동기화",
    "핀과 숨김은 세션 한정",
    "광고 표시",
  ],
  proFeatures: [
    "노드 무제한",
    "핀, 숨김 영구 저장",
    "자동 동기화",
    "이미지 내보내기",
    "광고 제거",
  ],

  // 해지 만류
  cancelTitle: "구독 관리",
  cancelSubtitle: "해지하면 다음 기능을 더 쓸 수 없습니다",
  cancelKeeps: [
    "노드 무제한 — Free는 최근 수정순 1,000개까지만 보입니다",
    "숨김과 핀 고정 영구 저장 — Free는 새로고침하면 초기화됩니다",
    "광고 없음 — Free는 화면 하단에 광고가 표시됩니다",
  ],
  cancelNote:
    "해지해도 이미 결제한 기간이 끝날 때까지는 Pro가 그대로 유지되고, 이후 추가 청구는 없습니다. 결제 후 14일 이내라면 전액 환불됩니다.",
  cancelKeep: "계속 사용하기",
  cancelContinue: "해지 진행",
  cancelReasonTitle: "떠나는 이유를 알려주세요",
  cancelReasonSubtitle: "선택 사항입니다. 답하지 않아도 해지할 수 있습니다",
  cancelReasons: [
    "가격이 부담됨",
    "필요한 기능이 없음",
    "생각보다 잘 안 쓰게 됨",
    "오류나 불편함이 있음",
    "다른 서비스를 쓰기로 함",
    "기타",
  ],
  cancelDetailPlaceholder: "더 하고 싶은 말 (선택)",
  skip: "건너뛰기",
  sendAndContinue: "보내고 계속",
  cancelPortalNote: "두 버튼 모두 Paddle 구독 관리 화면으로 이동합니다",

  // 로그인 화면
  tagline: "노션 워크스페이스의 페이지와 데이터베이스를 하나의 노드 그래프로 펼쳐 보는 도구",
  continueWithGoogle: "Google로 계속하기",
  disconnectNotion: "노션 연결 해제",
  disconnectNotionHint: "서버에 보관한 접근 토큰을 즉시 삭제합니다",
  disconnect: "해제",
  disconnectConfirm: "연결을 해제할까요? 다시 연결하려면 노션 페이지를 다시 고르게 됩니다",
  disconnectFailed: "연결을 해제하지 못했습니다. 잠시 뒤 다시 시도해 주세요",
  deleteAccount: "회원 탈퇴",
  deleteAccountConfirm: (pro: boolean) =>
    "탈퇴할까요? 계정, 노션 연결, 저장한 설정을 바로 삭제하며 되돌릴 수 없습니다. 노션의 페이지는 그대로 남습니다." +
    (pro
      ? "\n\nPro 이용도 바로 끝나고 남은 기간은 사라집니다. 결제한 구독은 함께 해지되며, 환불은 환불 정책에 따라 따로 요청해야 합니다."
      : ""),
  deleteAccountFailed: "탈퇴를 마치지 못했습니다. 잠시 뒤 다시 시도하거나 문의 메일로 알려 주세요",
  signInNote: "어느 기기에서든 같은 계정으로 들어옵니다",
  agreePrefix: "계속하면 ",
  agreeMiddle: "과 ",
  agreeSuffix: "에 동의하는 것입니다",
  loginError: (e: string) => `연결에 실패했습니다: ${e}`,
  guide: "사용 가이드",
  faq: "자주 묻는 질문",
  blogNav: "게시글",
  relatedPosts: "다른 글",
  aboutNav: "소개",
  footerLabel: "사이트 메뉴",
  postMeta: (author: string, published: string, updated: string) =>
    published === updated ? `${author}, ${published}` : `${author}, ${published} 게시, ${updated} 수정`,
  contact: "문의",
  otherLanguage: "English",

  // 글 안의 유도 블록 — 처음 온 사람은 예시로, 다 읽은 사람은 바로 연결로 보낸다
  ctaDemoLabel: "예시 그래프 만져 보기",
  ctaDemoNote: "로그인 없이 바로. 노드를 끌어 보고 눌러 볼 수 있습니다.",
  ctaLoginLabel: "내 노션 워크스페이스로 보기",
  ctaLoginNote: "구글로 로그인한 뒤 노션 워크스페이스를 연결합니다. 무료로 페이지 1,000개까지.",

  // 쿠키 배너
  cookieBody:
    "Free 이용자에게 광고를 보여주기 위해 광고 쿠키를 사용합니다. 로그인 등 필수 쿠키는 동의 없이 항상 사용됩니다.",
  cookieAccept: "동의",
  cookieReject: "거부",

  // 면책
  disclaimer:
    "Notion-mind는 Notion Labs, Inc.와 무관한 독립 서비스입니다. Notion 및 Notion 로고는 Notion Labs, Inc.의 상표입니다.",
};

type Shape = typeof ko;

const en: Shape = {
  close: "Close",
  free: "Free",
  pro: "Pro",

  graphLoading: "Reading your workspace…",
  graphLoadingHint: "Large workspaces take a moment",
  graphReadingPages: (n: string) => `Reading ${n} pages…`,
  graphError: (e: string) => `Could not load the graph: ${e}`,
  graphRelogin: "Sign in again",
  graphUnavailable: "This browser cannot display the graph",
  graphUnavailableHint: "Turn on hardware acceleration (WebGL) in your browser settings, or open this page in another browser",
  graphEmpty: "Nothing to show yet",
  graphEmptyHint: "Check that you shared at least one page when connecting Notion",
  graphTruncated: (shown: string, total: string) => `Showing ${shown} of ${total} — `,
  graphTruncatedPro: "Pro shows everything",

  searchPlaceholder: "Search pages",
  filter: "Filter",
  comingSoon: "Coming soon",
  settings: "Settings",

  pageCountSuffix: (limit: string) => ` / ${limit} pages`,
  pageCountPages: " pages",
  unlimited: "Unlimited",
  seeAllWithPro: "See everything with Pro",
  viewPlans: "View plans",

  lightMode: "Light mode",
  darkMode: "Dark mode",
  zoom: "Zoom",
  zoomReset: "Reset to 100%",

  hideNode: "Hide",
  unpin: "Unpin",
  pin: "Pin",
  hiddenShowAll: (n: number) => `${n} hidden, show all`,
  hiddenListOpen: "View hidden",
  hiddenListClose: "Close hidden list",
  hiddenPanelTitle: (n: number) => `${n} hidden`,
  hiddenPanelEmpty: "Nothing is hidden",
  show: "Show",
  showAll: "Show all",

  database: "Database",
  page: "Page",
  detailParent: "Lives in",
  detailLoading: "Loading details…",
  detailError: (e: string) => `Could not load: ${e}`,
  detailProperties: "Properties",
  detailLastEdited: "Last edited",
  detailRelations: (n: number) => `Relations ${n}`,
  detailChildren: (n: number) => `Children ${n}`,
  detailBody: "Preview",
  detailMore: "…continue reading in Notion",
  openInNotion: "Open in Notion ↗",
  untitled: "Untitled",
  unnamedPerson: "User",
  relationCount: (n: number) => `${n} linked`,
  propDescription: "Description",
  propSchema: "Properties",
  adSlot: "AD — ad slot (Free)",
  adLabel: "Advertisement",

  plan: "Plan",
  manageSubscription: "Manage subscription",
  manageSubscriptionHint: "Cancel, change card, receipts",
  inviteFriend: "Invite a friend",
  inviteHint: (n: number) => `You both get ${n} more nodes when they join`,
  inviteProgress: (n: number, max: number, bonus: string) => `${n}/${max} invited, +${bonus} nodes`,
  inviteCopy: "Copy link",
  inviteCopied: "Copied",
  connectedPages: "Connected pages",
  connectedPagesHint: "Pick which pages and databases the graph reads",
  change: "Change",
  manualSync: "Sync now",
  lastSync: (time: string) => `Last ${time}`,
  syncing: "Syncing…",
  syncNow: "↻ Sync",
  removeAds: "No ads",
  autoSync: "Automatic sync",
  demo: "Live example",
  demoWorkspace: "Example workspace",
  seeWhatItDoes: "See what it does ↓",
  demoHeading: "Try it without signing in",
  demoLead: "Below is an example workspace of the kind a small product team keeps. Drag it, zoom it and open the nodes exactly as you would with your own.",
  exportImage: "Image export",
  filterOrphans: "Only unconnected",
  filterOrphansHint: "No relation property links them anywhere",
  filterOrphansCount: (n: string) => `${n}`,
  filterDatabases: "Databases",
  filterPages: "Pages",
  filterHierarchy: "Parent lines",
  filterHierarchyHint: "Off leaves only relation lines",
  filterCollapseAll: "Collapse all databases",
  filterCollapseAllHint: "Hide the pages inside each database",
  dbColors: "Color by database",
  dbColorsHint: "A database and its pages share a color",
  collapseDb: "Collapse",
  expandDb: (n: string) => `Expand ${n}`,
  focusLinked: "Only linked",
  focusShowing: (title: string) => `Showing what links to ${title}`,
  focusDepth1: "1 step",
  focusDepth2: "2 steps",
  focusClear: "Show all",
  orphanChip: (n: string) => `${n} unconnected`,
  exportPng: "Save PNG",
  exporting: "Saving…",
  exportFailed: "Could not save the image",
  language: "Language",
  devMode: "Dev mode",
  devModeHint: "Switch screens without a real subscription",
  turnOff: "Turn off",
  logout: "Sign out",
  logoutConfirm: "Sign out?",
  legend: "Legend",
  legendHierarchy: "Membership (page in a database, page or database inside a page)",
  legendRelation: "Relation property",
  legendHover: "Links from the hovered node",
  terms: "Terms",
  privacy: "Privacy",
  policyNotice: (day: string) => `Our Terms and Privacy Notice change on ${day}, adding friend invitations and account deletion`,
  policyCurrentNote: (day: string) => `This is the version in effect now. A new version takes effect on ${day}.`,
  policyNextNote: (day: string) => `This version takes effect on ${day}.`,
  policySeeNext: "Preview the new version",
  policySeeCurrent: "See the version in effect now",
  refund: "Refunds",

  paywallTitle: "Upgrade to Pro",
  paywallSubtitle: "This feature is part of the Pro plan",
  paywallCta: (price: number) => `From $${price} a month — see plans`,
  later: "Not now",
  paywallBenefits: [
    "Unlimited nodes (Free stops at 1,000)",
    "Hidden nodes and pins saved for good",
    "Automatic sync",
    "Image export",
    "No ads",
  ],

  backToGraph: "← Back to graph",
  pricingTitle: "Plans",
  pricingSubtitle: "Open up your whole workspace, with nothing held back",
  monthly: "Monthly",
  yearly: "Yearly",
  discountOff: (pct: number) => `Save ${pct}%`,
  currentPlan: "Current plan",
  recommended: "Recommended",
  perMonth: " / month",
  perYear: " / year",
  billedYearly: (total: string) => `$${total} billed once a year`,
  billedMonthly: "Renews monthly, cancel anytime",
  taxIncluded: ", VAT included",
  yearlySaving: (saving: number) => `Save $${saving} a year versus monthly`,
  subscribePro: "Subscribe to Pro",
  checkoutLoading: "Loading checkout…",
  checkoutConfirming: "Confirming payment…",
  loginToSubscribe: "Sign in with Google to subscribe",
  refundNote: "Full refund within 14 days, ",
  redeemTitle: "Event code",
  redeemHint: "Got a code? Enter it here",
  redeemPlaceholder: "NM1030",
  redeemButton: "Apply",
  redeemApplying: "Checking…",
  redeemOk: (until: string) => `Pro is on until ${until}`,
  redeemInvalid: "No such code",
  redeemClosed: "The event has ended",
  redeemAlreadyJoined: "This account or workspace already joined the event",
  redeemAlreadyPro: "You are already subscribed to Pro",
  redeemNoLogin: "Sign in and connect Notion first",
  redeemError: "Could not check that right now. Try again in a moment",
  promoPro: (until: string) => `Pro trial, until ${until}`,
  trialStart: "Try Pro free for 3 days",
  trialHint: "No card needed, goes back to Free on its own",
  trialUsed: "This account or workspace already had a trial",
  promoProHint: "Goes back to Free on its own when it ends",
  freeFeatures: [
    "1,000 nodes (most recently edited)",
    "Every graph feature, relations included",
    "Manual sync",
    "Hidden nodes and pins last the session",
    "Ads shown",
  ],
  proFeatures: [
    "Unlimited nodes",
    "Hidden nodes and pins saved for good",
    "Automatic sync",
    "Image export",
    "No ads",
  ],

  cancelTitle: "Manage subscription",
  cancelSubtitle: "Cancelling gives up the following",
  cancelKeeps: [
    "Unlimited nodes — Free shows only the 1,000 most recently edited",
    "Hidden nodes and pins saved for good — Free forgets them on refresh",
    "No ads — Free shows a banner at the bottom of the screen",
  ],
  cancelNote:
    "Cancelling keeps Pro running until the period you already paid for ends, and nothing is charged after that. Within 14 days of payment you get a full refund.",
  cancelKeep: "Keep Pro",
  cancelContinue: "Continue to cancel",
  cancelReasonTitle: "Tell us why you are leaving",
  cancelReasonSubtitle: "Optional. You can cancel without answering",
  cancelReasons: [
    "Too expensive",
    "Missing a feature I need",
    "I did not use it as much as I expected",
    "Bugs or rough edges",
    "Switching to something else",
    "Something else",
  ],
  cancelDetailPlaceholder: "Anything else you want to say (optional)",
  skip: "Skip",
  sendAndContinue: "Send and continue",
  cancelPortalNote: "Both buttons open the Paddle subscription page",

  tagline:
    "A tool that lays out the pages and databases of your Notion workspace as one node graph",
  continueWithGoogle: "Continue with Google",
  disconnectNotion: "Disconnect Notion",
  disconnectNotionHint: "Deletes the access token we hold on the server",
  disconnect: "Disconnect",
  disconnectConfirm: "Disconnect? Reconnecting means picking your Notion pages again",
  disconnectFailed: "Could not disconnect Notion. Please try again in a moment",
  deleteAccount: "Delete account",
  deleteAccountConfirm: (pro: boolean) =>
    "Delete your account? Your account, Notion connection and saved settings are deleted right away and cannot be restored. Your pages in Notion are not affected." +
    (pro
      ? "\n\nPro ends right away and the remaining time is lost. A paid subscription is cancelled too. Refunds are separate and follow the refund policy."
      : ""),
  deleteAccountFailed: "Could not finish deleting your account. Please try again in a moment or email us",
  signInNote: "Sign in once, open it on any device",
  agreePrefix: "By continuing you agree to the ",
  agreeMiddle: " and the ",
  agreeSuffix: "",
  loginError: (e: string) => `Connection failed: ${e}`,
  guide: "Guide",
  faq: "FAQ",
  blogNav: "Posts",
  relatedPosts: "More posts",
  aboutNav: "About",
  footerLabel: "Site menu",
  postMeta: (author: string, published: string, updated: string) =>
    published === updated ? `By ${author}, ${published}` : `By ${author}, published ${published}, updated ${updated}`,
  contact: "Contact",
  otherLanguage: "한국어",

  ctaDemoLabel: "Try the example graph",
  ctaDemoNote: "No sign-in. Drag the nodes and open them.",
  ctaLoginLabel: "See my own Notion workspace",
  ctaLoginNote: "Sign in with Google, then connect your Notion workspace. Free for up to 1,000 pages.",

  cookieBody:
    "We use advertising cookies to show ads to Free users. Strictly necessary cookies, such as the sign-in session, are always used.",
  cookieAccept: "Accept",
  cookieReject: "Reject",

  disclaimer:
    "Notion-mind is an independent service, not affiliated with Notion Labs, Inc. Notion and the Notion logo are trademarks of Notion Labs, Inc.",
};

export const DICT: Record<Lang, Shape> = { ko, en };
export type Dict = Shape;

/** 법률 문서는 한국어판과 영문판 경로가 다르다 */
export function legalPath(lang: Lang, doc: "terms" | "privacy" | "refund"): string {
  return langHref(lang, `/${doc}`);
}

/**
 * 접두사 없는 경로를 그 언어의 주소로 바꾼다. 언어 전환과 hreflang 이 같은 함수를 쓴다.
 * 넘어온 경로에 이미 접두사가 붙어 있어도 한 번만 붙도록 먼저 떼어낸다.
 */
export function langHref(lang: Lang, pathname: string): string {
  const bare =
    pathname === LANG_PREFIX || pathname.startsWith(`${LANG_PREFIX}/`)
      ? pathname.slice(LANG_PREFIX.length) || "/"
      : pathname;
  if (lang === "en") return bare;
  return bare === "/" ? LANG_PREFIX : `${LANG_PREFIX}${bare}`;
}

/** 만료일 같은 날짜 한 줄 표시. 서버와 클라이언트가 같은 문자열을 내도록 UTC 로 고정한다 */
export function formatDay(iso: string, lang: Lang): string {
  return new Date(iso).toLocaleDateString(lang === "ko" ? "ko-KR" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
