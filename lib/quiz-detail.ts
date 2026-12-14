import {
  eventCode,
  quizData,
  quizStatus,
  type QuizItem,
  type QuizStatus,
} from "@/lib/data";
import {
  dayLabel,
  daysUntil,
  formatDotDate,
  formatKoreanDate,
} from "@/lib/date";
import { formatDeadline, hasEndTime } from "@/lib/deadline";
import { stripMarkup } from "@/lib/markup";
import { faqPageJsonLd, type FaqPageJsonLd } from "@/lib/seo";

/**
 * `/quiz/[id]` 상세 페이지의 본문 생성기.
 *
 * 공통 섹션 템플릿에 `data/quizzes.json` 의 검증된 값(기간·경품·참여 조건·응모 순서)을
 * 끼워 넣어 이벤트마다 다른 응모 가이드를 만든다. 여기서 새 사실을 만들지 않는다 —
 * 공지에 없는 정답·경품·일정은 쓰지 않고, 모르는 값은 "공지 확인"으로 남긴다.
 *
 * 본문 표기:
 *   `**굵게**` · `__밑줄__` · `==형광펜==` — `components/quiz/RichText` 가 해석한다.
 *   복사용 텍스트에서는 마커를 지운다(`stripMarkup`).
 */

export type DetailBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[]; title?: string }
  | { type: "ol"; items: string[]; title?: string }
  | { type: "dl"; items: { term: string; desc: string }[]; title?: string }
  | {
      type: "answers";
      items: { question: string; answer: string }[];
      title?: string;
      note?: string;
    };

export type DetailSection = {
  id: string;
  heading: string;
  blocks: DetailBlock[];
};

export type QuizDetail = {
  item: QuizItem;
  code: string;
  status: QuizStatus;
  /** 마감까지 남은 일수(마감일이면 0, 지났으면 음수) */
  daysLeft: number;
  ddayText: string;
  sections: DetailSection[];
  /** 복사 버튼이 넣는 SEO 포맷 텍스트 */
  copyText: string;
  /** 본문(섹션) 글자 수 — 마커 제외 */
  charCount: number;
  seoTitle: string;
  seoDescription: string;
  updatedAtLabel: string;
};

/** 본문 마커를 걷어 낸 순수 텍스트 — 목록 카드도 같은 규칙을 쓴다. */
export { stripMarkup };

export function sectionPlainText(section: DetailSection): string {
  const parts: string[] = [section.heading];
  for (const block of section.blocks) {
    if (block.type !== "p" && block.title) parts.push(block.title);
    if (block.type === "p") parts.push(block.text);
    else if (block.type === "dl") {
      for (const entry of block.items) parts.push(`${entry.term}: ${entry.desc}`);
    } else if (block.type === "answers") {
      for (const entry of block.items) {
        parts.push(`${entry.question} → 정답: ${entry.answer}`);
      }
      if (block.note) parts.push(block.note);
    } else {
      parts.push(...block.items);
    }
  }
  return stripMarkup(parts.join("\n"));
}

/** 마지막 글자에 받침이 있는지 (조사 선택용) */
function hasBatchim(word: string): boolean {
  const last = word.trim().slice(-1);
  const code = last.charCodeAt(0);
  if (Number.isNaN(code) || code < 0xac00 || code > 0xd7a3) return false;
  return (code - 0xac00) % 28 !== 0;
}

/** '질병관리청' → '이', '경기도' → '가' */
function josa(word: string, pair: "이/가" | "은/는" | "을/를"): string {
  const [withBatchim, withoutBatchim] = pair.split("/");
  return hasBatchim(word) ? withBatchim : withoutBatchim;
}

/** 2026년 12월 14일 (월) */
function fullDate(iso: string): string {
  return `${iso.slice(0, 4)}년 ${formatKoreanDate(iso)}`;
}

/** 두 날짜 사이 일수 (b - a) */
function daysBetween(a: string, b: string): number {
  return daysUntil(b, a);
}

function won(amount: number): string {
  return `${amount.toLocaleString("ko-KR")}원`;
}

/** 이벤트마다 문장이 똑같아지지 않게, 번호로 표현을 고른다. */
function pick<T>(variants: readonly T[], seed: number): T {
  return variants[seed % variants.length];
}

function hasTag(item: QuizItem, tag: string): boolean {
  return (item.tags ?? []).some((value) => value.includes(tag));
}

function hasOnceLimit(item: QuizItem): boolean {
  return /1\s*인\s*1\s*회|1개당\s*1회|1회/.test(item.eligibility);
}

function onceLine(item: QuizItem): string {
  if (hasOnceLimit(item)) {
    return "응모는 **1인 1회**만 인정됩니다";
  }
  return "공지에 적힌 응모 횟수 제한을 먼저 확인하세요";
}

/**
 * "제출 전 체크리스트"의 응모 횟수 줄.
 *
 * 예전에는 모든 이벤트에 "(1인 1회)"를 붙였는데, 공지에 횟수 제한이 없는
 * 이벤트(#020·#025 등)에도 그 문장이 나가 사실과 어긋났다. 이제 참여 조건에
 * 제한이 적힌 이벤트에만 "1인 1회"를 쓰고, 아니면 확인한 사실만 적는다.
 */
function onceChecklistLine(item: QuizItem): string {
  return hasOnceLimit(item)
    ? "이미 응모한 적이 없는지 확인했습니다(공지 기준 1인 1회)."
    : "공지에 응모 횟수 제한이 없어, 한 번만 응모했습니다.";
}

function loginLine(item: QuizItem): string {
  if (hasTag(item, "로그인 필요")) {
    return "이 이벤트는 **로그인이 필요**하니 응모 전에 계정과 비밀번호를 준비해 두세요.";
  }
  if (hasTag(item, "로그인 없음") || hasTag(item, "로그인 불필요")) {
    return "회원가입이나 로그인 없이 **휴대전화번호만으로** 응모할 수 있습니다.";
  }
  return "로그인 필요 여부는 공지의 참여 조건에서 한 번 더 확인하세요.";
}

function prizeShapeLine(item: QuizItem): string {
  switch (item.prizeType) {
    case "네이버페이":
      return "네이버페이 포인트는 당첨 안내 뒤 네이버페이로 들어오고, 유효기간이 정해져 있으니 들어온 날 바로 확인해 두세요.";
    case "모바일 상품권":
      return "모바일 상품권은 문자로 교환권이 오고, 쓸 수 있는 매장과 유효기간이 정해져 있습니다. 받은 날 사용처부터 확인하세요.";
    default:
      return "기프티콘은 문자나 메신저로 오는 경우가 대부분이고 유효기간이 짧아, 받은 뒤 바로 저장해 두는 편이 안전합니다.";
  }
}

function urgencyLine(days: number, status: QuizStatus): string {
  if (status === "closed") {
    return "지금은 응모할 수 없지만 당첨 발표일과 다음 회차 일정을 확인하는 데 쓸 수 있습니다.";
  }
  if (days === 0) {
    return "**오늘이 마지막 날**이라 공지에 적힌 마감 시각 전에 제출을 마쳐야 합니다.";
  }
  if (days <= 3) {
    return "마감이 사흘 안이라 오늘 안에 응모까지 마치는 게 안전합니다.";
  }
  if (days <= 7) {
    return "남은 기간이 일주일 안쪽이라 미루면 그대로 마감될 수 있습니다.";
  }
  return "기관이 조기 마감하는 경우도 있어 여유가 있을 때 응모해 두는 편이 좋습니다.";
}

function ddaySentence(days: number, status: QuizStatus, seed: number): string {
  if (status === "closed") {
    return pick(
      [
        "마감일이 지나 **응모가 끝났습니다**.",
        "응모 기간이 지나 현재는 **마감** 상태입니다.",
      ],
      seed,
    );
  }
  if (days === 0) {
    return pick(["**오늘이 마감일**입니다.", "마감일이 **바로 오늘**입니다."], seed);
  }
  return pick(
    [
      `마감까지 **${days}일** 남았습니다.`,
      `오늘부터 마감일까지 **${days}일**입니다.`,
      `남은 기간은 **${days}일**입니다.`,
    ],
    seed,
  );
}

function hintHeading(item: QuizItem): string {
  // 정답을 실은 이벤트는 "정답" 카드를 맨 위에 두되, 설문 성격은 "문항"도 함께 남긴다.
  if ((item.answers ?? []).length > 0) {
    return item.category === "설문"
      ? "문항 구성·정답 및 참여 조건"
      : "정답·힌트 및 참여 조건";
  }
  return item.category === "설문"
    ? "문항 구성·힌트 및 참여 조건"
    : "정답·힌트 및 참여 조건";
}

function factBullets(item: QuizItem): string[] {
  const bullets: string[] = [];
  if (item.category === "설문") {
    bullets.push(`**문항 구성** — ${item.entryType}`);
    bullets.push(
      "**답안 준비** — 이용 경험이나 개선 의견을 한두 줄 미리 생각해 두면 빨리 끝납니다.",
    );
    bullets.push(
      "**평가 방식** — 정답이 아니라 응답을 마친 사람 중 추첨하는 방식입니다.",
    );
  } else {
    bullets.push(`**문제 형식** — ${item.entryType}`);
    bullets.push(
      item.answers?.length
        ? "**정답 근거** — 공식 공지·영상에서 직접 확인한 정답만 적었습니다. 응모 직전에 한 번 더 대조하세요."
        : "**정답 확인** — 응모 페이지와 공지에 첨부된 자료에서 직접 확인해야 하며, 확인되지 않은 정답은 적지 않았습니다.",
    );
    if (/영상|랩|유튜브/.test(item.entryType) || /영상/.test(item.summary)) {
      bullets.push(
        "**영상 시청** — 자막과 화면에 답의 근거가 나오는 경우가 많으니 끝까지 본 뒤 고르세요.",
      );
    } else {
      bullets.push(
        "**제출 전 확인** — 제출 뒤에는 답을 고치기 어려운 경우가 많으니 한 번 더 훑으세요.",
      );
    }
  }
  return bullets;
}

function buildSections(
  item: QuizItem,
  today: string,
  seed: number,
  status: QuizStatus,
  days: number,
): DetailSection[] {
  const closed = status === "closed";
  const gapToAnnounce =
    item.announceDate && item.announceDate > item.endDate
      ? daysBetween(item.endDate, item.announceDate)
      : null;

  const overview: DetailSection = {
    id: "overview",
    heading: "이벤트 개요 및 참여 기간",
    blocks: [
      {
        type: "p",
        text: `**${item.host}**${josa(item.host, "이/가")} 진행하는 **${item.title}**입니다. ${item.summary}`,
      },
      {
        type: "p",
        text: pick(
          [
            `응모 기간은 __${fullDate(item.startDate)}부터 ${fullDate(item.endDate)}까지__입니다. ${fullDate(today)} 기준 ${ddaySentence(days, status, seed)} ${urgencyLine(days, status)}`,
            `이 이벤트의 응모 창은 __${formatDotDate(item.startDate)} ~ ${formatDotDate(item.endDate)}__입니다. ${fullDate(today)} 기준 ${ddaySentence(days, status, seed + 1)} ${urgencyLine(days, status)}`,
          ],
          seed,
        ),
      },
      {
        type: "dl",
        title: "한눈에 보는 기본 정보",
        items: [
          { term: "주최", desc: `${item.host} (${item.hostType})` },
          { term: "분류", desc: item.category },
          { term: "응모 기간", desc: `${formatDotDate(item.startDate)} ~ ${formatDotDate(item.endDate)}${hasEndTime(item.endTime) ? ` ${item.endTime}` : ""}` },
          { term: "예상 소요", desc: item.estimatedMinutes ? `약 ${item.estimatedMinutes}분` : "공지 확인" },
        ],
      },
      {
        type: "p",
        text: hasEndTime(item.endTime)
          ? `공지에 적힌 마감 시각은 ==${formatDotDate(item.endDate)} ${item.endTime}==입니다. 그 시각이 지나면 응모할 수 없으니 그 전에 제출을 마치세요.`
          : hasTag(item, "마감 시간 있음")
            ? `공지에 **마감 시각**이 따로 적혀 있으니 ==${formatDotDate(item.endDate)} 낮 시간에 응모를 마치세요.==`
            : "마감은 공지에 적힌 날짜를 기준으로 하며, 시각이 함께 적힌 경우에는 그 시각이 지나면 닫힙니다.",
      },
    ],
  };

  const prize: DetailSection = {
    id: "prize",
    heading: "경품 내역 및 당첨자 발표",
    blocks: [
      {
        type: "p",
        text: `경품은 __${item.prize}__입니다.${
          item.winners
            ? ` 당첨 인원은 **${item.winners.toLocaleString("ko-KR")}명**이며 추첨으로 뽑습니다.`
            : ""
        }${item.prizeAmount ? ` 경품가는 **${won(item.prizeAmount)} 상당**입니다.` : ""}`,
      },
      { type: "p", text: prizeShapeLine(item) },
      {
        type: "dl",
        items: [
          { term: "경품", desc: item.prize },
          {
            term: "당첨 인원",
            desc: item.winners
              ? `${item.winners.toLocaleString("ko-KR")}명 추첨`
              : "공지 확인",
          },
          {
            term: "당첨 발표",
            desc: item.announceDate ? fullDate(item.announceDate) : "공지 확인",
          },
        ],
      },
      item.announceDate
        ? {
            type: "p",
            text: `당첨자는 **${fullDate(item.announceDate)}**에 발표됩니다. ${
              gapToAnnounce !== null && gapToAnnounce >= 7
                ? `마감 뒤 발표까지 ${gapToAnnounce}일이 걸리니 발표일을 달력에 적어 두세요.`
                : "마감 뒤 며칠 안에 결과가 나옵니다."
            } 기관 사정으로 하루 이틀 미뤄질 수 있어, 그날 연락이 없으면 공지 게시판도 함께 보세요.`,
          }
        : {
            type: "p",
            text: "공지에 당첨 발표일이 따로 적혀 있지 않습니다. 응모할 때 남긴 연락처로 개별 안내가 오는 경우가 많으니 문자와 스팸함을 함께 확인하세요.",
          },
      {
        type: "p",
        text: `경품은 적어 낸 연락처로만 갑니다. 번호가 틀리면 당첨돼도 받지 못할 수 있으니 ==제출 직전에 휴대전화번호를 한 글자씩 확인==하세요.`,
      },
    ],
  };

  // 공식 페이지에서 확인한 정답이 있으면 ③ 섹션 맨 위에 먼저 보여 준다.
  const answerBlocks: DetailBlock[] = item.answers?.length
    ? [
        {
          type: "answers",
          title: "확인된 정답",
          items: item.answers,
          note: item.answerNote,
        },
      ]
    : [];

  const hints: DetailSection = {
    id: "hints",
    heading: hintHeading(item),
    blocks: [
      ...answerBlocks,
      {
        type: "p",
        text:
          item.category === "설문"
            ? `참여 방식은 **${item.entryType}**입니다. 정답을 맞히는 조사가 아니라 이용 경험이나 의견을 남기면 응모됩니다. 아래는 공지에서 확인된 범위만 정리한 것입니다.`
            : item.answers?.length
              ? `참여 방식은 **${item.entryType}**입니다. 위 정답은 공식 공지·응모 페이지에서 직접 확인한 값이라, 문제가 바뀌지 않았다면 그대로 골라 제출하면 됩니다.`
              : `참여 방식은 **${item.entryType}**입니다. 정답이 공지에 그대로 적힌 경우도 있고 응모 페이지에서만 확인되는 경우도 있는데, 아래는 공지에서 확인된 범위입니다.`,
      },
      {
        type: "ul",
        title: item.category === "설문" ? "확인 포인트" : "정답 확인 포인트",
        items: factBullets(item),
      },
      {
        type: "p",
        text:
          item.category === "설문"
            ? `==문항은 응모 페이지에서 바뀔 수 있습니다.== 안내가 실제 문항과 다르면 **공식 응모 페이지가 우선**입니다.`
            : `==정답을 추측해 적지 마세요.== 안내와 실제 문제가 다르면 **공식 응모 페이지가 우선**이며, 그 자리에서 자료를 다시 읽고 고르면 됩니다.`,
      },
      {
        type: "p",
        text: `참여 대상은 **${item.eligibility}**입니다. ${loginLine(item)}${
          item.estimatedMinutes
            ? ` 예상 소요는 약 **${item.estimatedMinutes}분**입니다.`
            : ""
        }`,
      },
      {
        type: "p",
        text: `${
          item.winners === null || item.winners === undefined
            ? "공지에 당첨 인원이 따로 적혀 있지 않습니다. 추첨 인원은 응모 페이지나 당첨 발표에서 확인하세요. "
            : item.winners <= 50
              ? `당첨 인원이 **${item.winners.toLocaleString("ko-KR")}명**으로 적은 편이라 한 번의 응모로 당첨을 기대하기는 어렵습니다. 대신 응모에 드는 시간이 짧으니 다른 이벤트와 함께 챙기세요. `
              : `당첨 인원은 **${item.winners.toLocaleString("ko-KR")}명**입니다. `
        }${onceLine(item)}. 번호를 바꿔 여러 번 응모하면 중복으로 걸러질 수 있습니다.`,
      },
    ],
  };

  const howto: DetailSection = {
    id: "howto",
    heading: "참여 방법 및 공식 링크",
    blocks: [
      {
        type: "p",
        text: closed
          ? "이미 마감된 이벤트입니다. 다음 회차가 열릴 때 참고할 수 있도록 응모 순서를 그대로 남겨 둡니다."
          : "응모는 아래 순서로 진행합니다. 공식 페이지의 안내가 다르면 **공식 페이지를 따르세요**.",
      },
      { type: "ol", items: item.howTo },
      {
        type: "p",
        text: `공식 링크는 **${item.host}**${josa(item.host, "이/가")} 운영하는 페이지입니다. 실속허브는 기관 포스터 대신 ==공지 원문 링크==와 자체 제작 요약 카드만 씁니다. 바로 가기: ${item.link}`,
      },
      {
        type: "ul",
        title: "제출 전 체크리스트",
        items: [
          `마감(${formatDeadline(item.endDate, item.endTime)})을 다시 확인했습니다.`,
          "휴대전화번호·이메일 주소를 한 글자씩 확인했습니다.",
          onceChecklistLine(item),
          "응모 완료 화면을 캡처해 두었습니다.",
        ],
      },
    ],
  };

  const after: DetailSection = {
    id: "after",
    heading: "응모 후 할 일과 다음 일정",
    blocks: [
      {
        type: "p",
        text: closed
          ? `이미 마감된 이벤트라 지금은 응모할 수 없습니다. 당첨 결과는 ${
              item.announceDate ? `**${formatDotDate(item.announceDate)}**` : "공지"
            }에 발표되며, 같은 기관이 다음 회차를 열면 목록 상단에 다시 올라옵니다.`
          : `응모를 마쳤다면 발표일(${
              item.announceDate ? formatDotDate(item.announceDate) : "공지 확인"
            })을 달력에 적어 두세요. 발표일이 지나도록 안내가 없으면 스팸함과 차단 목록을 확인하고, 그래도 없으면 공지에 안내된 문의처로 물어보면 됩니다.`,
      },
      {
        type: "ul",
        title: "발표일 이후 할 일",
        items: [
          "당첨 안내를 받으면 기한 안에 수령 정보를 입력합니다.",
          "당첨되지 않아도 같은 기관이 다음 회차를 여는 경우가 많으니, 목록에서 같은 기관 이벤트를 함께 확인하세요.",
        ],
      },
    ],
  };

  return [overview, prize, hints, howto, after];
}

const SECTION_LABELS = ["①", "②", "③", "④", "⑤", "⑥"];

export function buildQuizDetail(item: QuizItem, today: string): QuizDetail {
  const status = quizStatus(item, today);
  const days = daysUntil(item.endDate, today);
  const dday = dayLabel(days);
  const sections = buildSections(item, today, item.eventNo, status, days);
  const code = eventCode(item.eventNo);

  const charCount = sections
    .map((section) => sectionPlainText(section))
    .join("")
    .replace(/\s+/g, " ").length;

  const seoTitle = `${code} ${item.title} (${item.host}·${
    status === "closed" ? "마감" : dday.text
  })`;

  const seoDescription = `${item.host} ${item.title} — ${
    item.prize
  }${item.winners ? ` ${item.winners.toLocaleString("ko-KR")}명 추첨` : ""}, 응모 기간 ${formatDotDate(
    item.startDate,
  )}~${formatDotDate(item.endDate)}. 참여 조건과 응모 순서, 공식 링크를 한 페이지에 정리했습니다.`;

  const header = [
    `[실속허브 ${code}] ${item.title}`,
    `주최: ${item.host} (${item.hostType})`,
    `응모 기간: ${formatDotDate(item.startDate)} ~ ${formatDotDate(item.endDate)}${hasEndTime(item.endTime) ? ` ${item.endTime}` : ""} (${
      status === "closed" ? "마감" : dday.text
    })`,
    `경품: ${item.prize}${
      item.winners ? ` · ${item.winners.toLocaleString("ko-KR")}명 추첨` : ""
    }`,
    `참여 대상: ${item.eligibility}`,
    `공식 링크: ${item.link}`,
    "",
  ];

  const body = sections.map((section, index) => {
    const label = SECTION_LABELS[index] ?? "";
    return `${label} ${section.heading}\n${sectionPlainText(section)
      .split("\n")
      .slice(1)
      .join("\n")}`;
  });

  const copyText = [
    ...header,
    ...body,
    "",
    `출처: 실속허브 https://silssok.vercel.app/quiz/${item.id}`,
  ].join("\n");

  return {
    item,
    code,
    status,
    daysLeft: days,
    ddayText: dday.text,
    sections,
    copyText,
    charCount,
    seoTitle,
    seoDescription,
    updatedAtLabel: formatDotDate(quizData.updatedAt.slice(0, 10)),
  };
}

/** 상세 페이지의 `Event` 구조화 데이터(JSON-LD). */
export function quizEventJsonLd(
  detail: QuizDetail,
  siteUrl: string,
): Record<string, unknown> {
  const { item, code } = detail;
  const url = `${siteUrl}/quiz/${item.id}`;
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `${code} ${item.title}`,
    description: item.summary,
    url,
    image: `${siteUrl}/quiz/og/${item.eventNo}`,
    startDate: item.startDate,
    endDate: hasEndTime(item.endTime)
      ? `${item.endDate}T${item.endTime}:00+09:00`
      : item.endDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    inLanguage: "ko-KR",
    isAccessibleForFree: true,
    location: {
      "@type": "VirtualLocation",
      url: item.link,
    },
    organizer: {
      "@type": "Organization",
      name: item.host,
      url: item.sourceLink ?? item.link,
    },
    offers: {
      "@type": "Offer",
      price: 0,
      priceCurrency: "KRW",
      url: item.link,
      availability: "https://schema.org/InStock",
    },
    keywords: [item.host, item.category, item.prizeType, ...(item.tags ?? [])].join(
      ", ",
    ),
  };
}

/**
 * 상세 페이지의 `FAQPage` 구조화 데이터 — 공식 자료로 확인한 정답만.
 *
 * 검색에서 "○○ 퀴즈 정답"처럼 정답을 찾는 사람이 가장 많이 들어오는 길이라,
 * 화면의 '확인된 정답' 카드와 **같은 값**을 구조화 데이터로도 내보낸다.
 * 정답이 확인되지 않은 이벤트는 `null` 이라 아무것도 넣지 않는다(추측 금지).
 */
export function quizAnswerFaqJsonLd(item: QuizItem): FaqPageJsonLd | null {
  if (!item.answers?.length) return null;
  return faqPageJsonLd(
    item.answers.map((entry) => ({ q: entry.question, a: entry.answer })),
  );
}

/** 상세 페이지의 BreadcrumbList 구조화 데이터. */
export function quizBreadcrumbJsonLd(
  item: QuizItem,
  siteUrl: string,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "실속허브",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "공공기관 퀴즈·설문",
        item: `${siteUrl}/quiz`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `${eventCode(item.eventNo)} ${item.title}`,
        item: `${siteUrl}/quiz/${item.id}`,
      },
    ],
  };
}

/** 마감일·마감 시각을 비교 가능한 한 문자열로 만든다. */
function deadlineKey(item: QuizItem): string {
  return `${item.endDate} ${item.endTime ?? "23:59"}`;
}

/**
 * 같은 기관·같은 경품 종류의 이웃 이벤트 — 상세 페이지 안쪽 링크용.
 *
 * **마감이 남은 이벤트만** 고른다. 마감된 이벤트로 보내면 방문자가 빈 응모 화면을
 * 만나고, 내부 링크가 마감 페이지로 흘러 다음 페이지로 이어지지 않는다.
 * 같은 기관 → 같은 경품 종류 → 나머지 순으로 묶고, 묶음 안에서는 마감이 가까운 순,
 * 마감이 같으면 고유 번호 순으로 정렬해 오늘 끝나는 이벤트가 먼저 보이게 한다.
 */
export function relatedQuizzes(
  item: QuizItem,
  today: string,
  limit = 3,
): QuizItem[] {
  const open = quizData.items.filter(
    (entry) => entry.id !== item.id && daysUntil(entry.endDate, today) >= 0,
  );
  const sameHost = open.filter((entry) => entry.host === item.host);
  const samePrize = open.filter(
    (entry) => entry.host !== item.host && entry.prizeType === item.prizeType,
  );
  const rest = open.filter(
    (entry) => entry.host !== item.host && entry.prizeType !== item.prizeType,
  );
  const byDeadline = (a: QuizItem, b: QuizItem): number => {
    const diff = deadlineKey(a).localeCompare(deadlineKey(b));
    return diff !== 0 ? diff : a.eventNo - b.eventNo;
  };
  return [...sameHost.sort(byDeadline), ...samePrize.sort(byDeadline), ...rest.sort(byDeadline)]
    .slice(0, limit);
}
