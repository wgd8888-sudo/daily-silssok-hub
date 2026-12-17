/**
 * `/3d` — 무료 3D 도안(STL) 찾기 → 출력 대행 주문까지의 기준 데이터.
 *
 * 이 파일의 링크는 **2026-12-11에 직접 접속해 검색 결과가 나오는 것을 확인한
 * 주소만** 담는다(2026-12-01 첫 확인). 확인하지 못한 사이트(예: 접속이 막힌
 * 곳)는 넣지 않는다. 가격·최소 주문 금액·납기는 업체가 언제든 바꿀 수 있으므로
 * 업체 조건의 확인일은 검색 링크와 따로 적고, 화면에서도 "확인일 기준"을
 * 함께 보여 준다.
 *
 * 2026-12-11 재확인에서 바꾼 것: MakerWorld 에서 `water dispenser tray`·
 * `plant saucer` 가 0건이 되어 검색어를 `water dispenser drip tray`·
 * `plant drip tray` 로 바꾸고, 무료 도안이 많은 Printables 를 네 번째
 * 플랫폼으로 더했다. 나머지 검색어는 세 사이트 모두 결과가 나왔다.
 *
 * 2026-12-17 재확인: MakerWorld·Thangs·Printables·Thingiverse 네 곳 모두
 * 대표 검색어(`water dispenser drip tray`)로 결과가 나왔고, 출력 대행 5곳도
 * 모두 200 응답이었다. 막힌 링크는 없어 주소·검색어는 그대로 두고 확인일만
 * 갱신했다.
 *
 * 데이터(`data/*.json`)가 아니라 코드에 두는 이유: 이 페이지는 매일 갱신되는
 * 수치가 아니라 사람이 확인해야 하는 링크 목록이라, 자동 루틴이 손대지 않는
 * 곳에 두고 `lib/three-d.test.ts` 로 형식만 고정한다.
 */

/** 도안 검색 링크를 확인한 날 (화면·테스트가 함께 본다) */
export const THREE_D_VERIFIED_AT = "2026-12-17";

/**
 * 출력 대행 업체의 가격·최소 주문 금액·납기를 마지막으로 확인한 날.
 * 링크 생존 여부는 `THREE_D_VERIFIED_AT` 로 더 자주 확인하지만, 요금표는
 * 화면을 다시 읽어야 확인되므로 따로 적는다(이 날 이후 바뀌었을 수 있음).
 */
export const PRINT_SHOP_DETAILS_VERIFIED_AT = "2026-12-01";

export type StlPlatform = {
  id: "makerworld" | "thingiverse" | "thangs" | "printables";
  name: string;
  /** 공식 도메인 — 테스트에서 링크 호스트를 이 값과 대조한다. */
  host: string;
  homeUrl: string;
  /** 이 사이트에서만 통하는 검색 결과 주소 만들기 */
  searchUrl: (query: string) => string;
  note: string;
};

/**
 * 무료 도안 플랫폼.
 *
 * 검색어는 영어가 훨씬 잘 잡힌다("물받이"보다 "drip tray"). 그래서 화면에서도
 * 한국어 제목 아래에 실제로 넣을 영어 검색어를 같이 보여 준다.
 */
export const STL_PLATFORMS: readonly StlPlatform[] = [
  {
    id: "makerworld",
    name: "MakerWorld",
    host: "makerworld.com",
    homeUrl: "https://makerworld.com/ko",
    searchUrl: (query) =>
      `https://makerworld.com/ko/search/models?keyword=${encodeURIComponent(query)}`,
    note: "모델 수가 가장 많고 한국어 화면을 지원합니다. 다운로드에는 로그인이 필요할 수 있어요.",
  },
  {
    id: "thingiverse",
    name: "Thingiverse",
    host: "thingiverse.com",
    homeUrl: "https://www.thingiverse.com/",
    searchUrl: (query) =>
      `https://www.thingiverse.com/search?q=${encodeURIComponent(query)}&type=things`,
    note: "가장 오래된 무료 도안 사이트입니다. 모델마다 라이선스가 다르니 판매용 출력 전에 확인하세요.",
  },
  {
    id: "thangs",
    name: "Thangs",
    host: "thangs.com",
    homeUrl: "https://thangs.com/",
    searchUrl: (query) => `https://thangs.com/search/${encodeURIComponent(query)}`,
    note: "여러 사이트의 도안을 한 번에 검색합니다. 일부는 유료 회원 전용이라 '무료 다운로드' 표시를 확인하세요.",
  },
  {
    id: "printables",
    name: "Printables",
    host: "printables.com",
    homeUrl: "https://www.printables.com/",
    searchUrl: (query) =>
      `https://www.printables.com/search/models?q=${encodeURIComponent(query)}`,
    note: "3D프린터 회사(Prusa)가 운영하는 무료 도안 사이트입니다. 검색 결과에 'Free' 표시가 붙은 모델만 무료입니다.",
  },
] as const;

export type StlIdea = {
  id: string;
  emoji: string;
  title: string;
  /** 플랫폼 검색창에 넣을 영어 검색어 */
  query: string;
  /** 이 도안이 실속인 이유 — 카드에 한 줄 */
  why: string;
};

/**
 * 집에서 실제로 자주 깨지거나 물때가 끼는 '실속템'.
 * 전부 2026-12-11에 위 플랫폼에서 검색 결과가 나오는 것을 확인한 검색어다.
 * (`water dispenser tray`·`plant saucer` 는 MakerWorld 에서 0건이라 drip tray
 *  를 붙인 형태로 바꿨다 — 짧은 명사만으로는 결과가 비는 사이트가 있다.)
 */
export const STL_IDEAS: readonly StlIdea[] = [
  {
    id: "water-dispenser-tray",
    emoji: "💧",
    title: "정수기·냉장고 물받이",
    query: "water dispenser drip tray",
    why: "정품 받침이 1만5천원대인데, 같은 자리에 놓을 트레이는 출력비 몇 천원이면 됩니다.",
  },
  {
    id: "detergent-drip-tray",
    emoji: "🧴",
    title: "세제 계량컵 받침",
    query: "laundry detergent drip tray",
    why: "세제병 아래에 깔아 두면 선반에 흘러내린 세제가 굳는 걸 막습니다.",
  },
  {
    id: "sink-drip-tray",
    emoji: "🫧",
    title: "싱크대 수세미·배수 트레이",
    query: "sink drip tray",
    why: "수세미 받침은 금방 미끄덩해집니다. 물 빠짐 홈이 있는 도안으로 갈면 됩니다.",
  },
  {
    id: "plant-saucer",
    emoji: "🪴",
    title: "화분 받침(물자국 방지)",
    query: "plant drip tray",
    why: "화분 지름에 딱 맞는 받침을 골라 창틀·책상 물자국을 없앨 수 있습니다.",
  },
] as const;

/** 검색 주소를 한 번에 만든다 — 화면에서 링크를 만들 때 쓴다. */
export function stlSearchUrl(platform: StlPlatform, query: string): string {
  return platform.searchUrl(query);
}

export type PrintShop = {
  id: string;
  name: string;
  url: string;
  /** FDM·SLA 처럼 어떤 방식으로 뽑는지 */
  method: string;
  /** 주문 방법 (업로드 → 견적 → 결제 흐름) */
  orderFlow: string;
  /** 최소 주문 금액·수량 — 확인된 것만 적는다 */
  minimum: string;
  shipping: string;
  leadTime: string;
  /** 이 업체를 고르면 좋은 경우 */
  bestFor: string;
  /** 주의할 점 */
  caution: string;
};

/**
 * 국내 온라인 3D 프린팅 대행.
 *
 * 1개만 올려서 견적·결제·택배까지 되는 곳만 넣었다. 대기업용 견적 위주의
 * 업체(크렐로·글룩)는 '최소 주문 금액' 때문에 작은 물받이 하나에는 오히려
 * 비싸므로, 그 사실을 caution 에 그대로 적어 둔다.
 */
export const PRINT_SHOPS: readonly PrintShop[] = [
  {
    id: "oneclickfactory",
    name: "원클릭 팩토리",
    url: "https://www.oneclickfactory.co.kr/print3D",
    method: "FDM (PLA 계열)",
    orderFlow: "STL·3MF·OBJ·STEP 업로드 → 즉시 자동 견적 → 결제",
    minimum: "최소 요금 1,000원 (수량 제한 없음)",
    shipping: "택배 3,700원 (제주 +3,000원, 직접 수령 무료)",
    leadTime: "출력이 끝나면 1일 안에 발송",
    bestFor: "작은 물받이 하나를 가장 싸게 뽑고 싶을 때",
    caution:
      "요금이 공개돼 있습니다 — 재료 1g당 58원 + 기계 시간 10분당 62원. 가격이 투명한 대신 소재는 PLA 계열뿐입니다.",
  },
  {
    id: "makerz",
    name: "메이커즈",
    url: "https://makerz.shop/",
    method: "FDM (PLA)",
    orderFlow: "파일 업로드 → 자동 견적서 → 견적번호로 스토어 결제",
    minimum: "1개부터 (별도 최소 금액 표기 없음)",
    shipping: "견적 금액과 별도",
    leadTime: "결제일부터 평균 4영업일",
    bestFor: "주말·야간에도 접수하고 출력 사진을 미리 받아 보고 싶을 때",
    caution:
      "최대 출력 크기가 250×250×250mm입니다. 서포트 제거·채움 밀도(부품은 70% 이상 권장)를 옵션으로 고릅니다.",
  },
  {
    id: "makerbox",
    name: "메이커박스",
    url: "https://www.makerbox.co.kr/quote",
    method: "FDM · SLA · SLS",
    orderFlow: "STL 업로드(회원가입 없이) → 자동 견적 → 검수·출력·후가공 → 배송",
    minimum: "견적 화면에서 확인",
    shipping: "주문 시 확인",
    leadTime: "견적 화면에 예상 출고일 표시",
    bestFor: "레진(SLA)처럼 표면이 매끈한 출력도 함께 비교할 때",
    caution:
      "소재·레이어 높이·채움률·수량을 바꿀 때마다 금액이 달라집니다. 한 번에 두세 조합을 견적 내 비교해 보세요.",
  },
  {
    id: "creallo",
    name: "크렐로",
    url: "https://creallo.com/ko/services/3d-printing",
    method: "FDM · SLA · SLS · 금속(SLM)",
    orderFlow: "STEP·STL 업로드 → AI 자동 견적·제조 가능성 검토 → 결제",
    minimum: "수량 제한(MOQ)은 없지만 공정별 최소 주문 금액(MOV)이 있음",
    shipping: "국내 직영 공장에서 제작·배송",
    leadTime: "자동 견적은 즉시, 담당자 검토는 보통 1영업일",
    bestFor: "정밀한 치수가 필요한 부품, 여러 개를 한 번에 주문할 때",
    caution:
      "FDM PLA 기준 최소 주문 금액이 표준 30,000원·완행 20,000원입니다. 6천원짜리 물받이 하나만 시키면 이 금액이 붙어 오히려 비쌉니다.",
  },
  {
    id: "gluck",
    name: "글룩(GLUCK)",
    url: "https://www.gluck.co.kr/",
    method: "산업용 SLA 중심 (대량 양산)",
    orderFlow: "파일·수량·마감을 정리해 견적 요청 → 엔지니어 검토 → 제작",
    minimum: "상담으로 확인 (시제품 1개부터 협의)",
    shipping: "상담으로 확인",
    leadTime: "형상·수량·마감에 따라 달라짐",
    bestFor: "같은 부품을 수십 개 이상 뽑거나 도색·마감까지 필요할 때",
    caution:
      "개인용 소형 1개 주문은 상담이 필요합니다. 급하면 위의 자동 견적 업체가 빠릅니다.",
  },
] as const;

export type MaterialGuide = {
  name: string;
  /** 물이 닿는 곳에 써도 되는지 한눈에 */
  water: "추천" | "보통" | "비추천";
  heat: string;
  price: string;
  comment: string;
};

/** 물받이처럼 물이 닿는 물건의 소재 선택 기준 */
export const MATERIAL_GUIDE: readonly MaterialGuide[] = [
  {
    name: "PETG",
    water: "추천",
    heat: "PLA보다 높음 (약 80℃ 부근까지)",
    price: "PLA보다 조금 비쌈",
    comment:
      "물이 닿는 물받이·수세미 받침에 가장 무난합니다. 잘 깨지지 않고 층 사이도 단단하게 붙습니다.",
  },
  {
    name: "PLA",
    water: "보통",
    heat: "약함 (60℃ 부근에서 변형)",
    price: "가장 저렴",
    comment:
      "물이 거의 안 닿는 컵홀더·정리함에 적합합니다. 뜨거운 물을 부으면 휩니다.",
  },
  {
    name: "ABS / ASA",
    water: "추천",
    heat: "높음",
    price: "비쌈 · 냄새와 수축 주의",
    comment:
      "강도와 내열이 필요할 때. 대행 업체에 맡기면 냄새·수축 문제를 업체가 처리해 줍니다.",
  },
  {
    name: "레진(SLA)",
    water: "보통",
    heat: "약함",
    price: "비쌈",
    comment:
      "표면이 매끈하지만 잘 깨지고 열에 약합니다. 물받이보다 피규어·장식용에 맞습니다.",
  },
] as const;

/** 사이즈 재는 법 — 도안을 고르기 전에 해 두면 재출력을 막는다. */
export const MEASURE_STEPS: readonly { title: string; detail: string }[] = [
  {
    title: "가로·세로·높이를 잰다",
    detail:
      "받침이 들어갈 자리의 안쪽 폭과 깊이, 그리고 위로 튀어나와도 되는 높이를 mm로 적습니다. 줄자 눈금이 cm면 10을 곱하세요.",
  },
  {
    title: "걸리는 턱과 배수구 위치를 본다",
    detail:
      "정수기 받침은 보통 앞쪽이 걸리는 구조입니다. 턱 높이와 물이 떨어지는 구멍 위치를 사진으로 남겨 두면 도안을 고를 때 비교가 쉽습니다.",
  },
  {
    title: "도안 크기를 5mm 여유 있게",
    detail:
      "출력물은 도안보다 0.2~0.4mm 정도 크게 나오고, 끼우는 구조는 여유가 없으면 들어가지 않습니다. 안쪽 치수는 5mm 정도 넉넉하게 잡으세요.",
  },
] as const;

/** 출력·사용 팁 */
export const PRINT_TIPS: readonly string[] = [
  "바닥면이 아래로 가게 눕혀 출력하면 서포트가 거의 필요 없습니다. 서포트 자국은 물때가 끼기 쉬운 홈이 됩니다.",
  "벽 두께는 1.2mm(0.4mm 노즐 3겹) 이상, 바닥은 3~4겹으로 두면 물이 스며드는 걸 줄일 수 있습니다.",
  "출력 후에는 층 사이 틈에 물이 남습니다. 따뜻한 물에 중성세제로 주 1회 씻고 완전히 말려 주세요.",
  "식수통에 직접 닿는 부분은 3D 프린팅 출력물을 쓰지 마세요. 물받이는 '떨어진 물'을 받는 용도로만 쓰는 게 안전합니다.",
  "도안 라이선스를 확인하세요. 무료 도안도 대부분 개인 사용은 되지만, 출력물을 팔려면 별도 허가가 필요합니다.",
] as const;
