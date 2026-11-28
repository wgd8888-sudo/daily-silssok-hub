# 실속허브 (daily-silssok-hub)

매일 갱신되는 **공공기관 퀴즈·설문 경품**, **생활 계산기 3종**, **정부·지자체 지원금 가이드**, **생필품 핫딜 체크리스트**를 한곳에 모은 Next.js 사이트입니다.

- **비용 0원 구성**: Vercel Hobby(무료) + GitHub(무료). 유료 DB·외부 유료 API를 쓰지 않습니다.
- **정적 렌더링 + ISR**: `/`, `/quiz` 페이지는 `revalidate = 1800`(30분)으로 갱신되어 D-Day가 최신 상태로 유지됩니다.
- **데이터 파일 기반**: 이벤트 목록은 `data/quizzes.json` 하나만 고치면 `/quiz`와 홈의 "마감 임박" 목록에 함께 반영됩니다. GitHub Actions나 자동 루틴이 이 파일만 갱신해도 됩니다.

## 기술 스택

| 구분 | 사용 |
| --- | --- |
| 프레임워크 | Next.js 16 (App Router) + React 19 + TypeScript |
| 스타일 | Tailwind CSS 4 + Pretendard (jsDelivr CDN) |
| UI 프리미티브 | `clsx` + `tailwind-merge` 기반 `cn()` 유틸, shadcn/ui 스타일 Button·Card·Badge·Tabs·Slider·Accordion |
| 아이콘 | `lucide-react` |
| 차트 | `recharts` |
| 모션 | `framer-motion` |
| 데이터 | 저장소 내 JSON 파일 (`data/*.json`) |
| 배포 | Vercel Hobby (무료) |

모든 UI 패키지는 무료 오픈소스이며, 유료 API나 유료 서비스는 사용하지 않습니다. 라이트/다크 모드는 `localStorage` + `prefers-color-scheme` 로 동작하고, 헤더 우측 토글에서 바꿀 수 있습니다.

### 디자인 시스템 메모

- 색·그림자·모서리 토큰은 `app/globals.css` 의 `@theme` 에서 관리합니다(브랜드 팔레트 = `--color-brand-*`).
- 차트는 브라우저 폭을 측정해야 하므로 `components/charts/ChartFrame.tsx` 가 마운트 후에만 그립니다(SSR/정적 빌드 유지).
- 모션이 필요한 컴포넌트만 `'use client'` 로 분리했고, 계산 로직은 모두 브라우저에서만 실행됩니다.

## 페이지 구성

| 경로 | 내용 |
| --- | --- |
| `/` | 오늘의 마감 임박 이벤트, 인기 계산기, 카테고리 카드 |
| `/quiz` | 공공기관 퀴즈·설문 목록 (D-Day, 주최·경품 필터, 진행중/마감 필터, 검색) |
| `/calc` | 단위가격 비교 · 예적금 실수령액 · 연봉 실수령액 계산기 (클라이언트 계산) |
| `/benefits` | 정부24·지역화폐·착한가격업소·에너지바우처·청년정책 가이드 |
| `/deals` | 생필품 결제 전 4단계 체크리스트 + 단위가격 계산 예시 |
| `/about` | 사이트 소개·데이터 기준·운영 원칙 |
| `/privacy` | 개인정보처리방침 (쿠키·광고 고지 포함) |
| `/sitemap.xml`, `/robots.txt` | 검색엔진용 자동 생성 |

## 이벤트 데이터 갱신 방법

`data/quizzes.json`의 `items` 배열에 항목을 추가하거나 수정합니다.

```json
{
  "id": "고유-id",
  "title": "이벤트 이름",
  "host": "주최 기관",
  "hostType": "공공기관 | 지자체 | 중앙부처",
  "category": "퀴즈 | 설문",
  "prize": "네이버페이 포인트 5,000원",
  "prizeType": "네이버페이 | 모바일 상품권 | 커피·기프티콘",
  "winners": 100,
  "entryType": "온라인 설문",
  "estimatedMinutes": 5,
  "startDate": "2026-11-16",
  "endDate": "2026-12-04",
  "announceDate": "2026-12-18",
  "eligibility": "참여 대상",
  "summary": "한두 문장 요약",
  "howTo": ["1단계", "2단계"],
  "link": "https://공식-참여-페이지",
  "linkLabel": "공식 페이지 열기",
  "sourceLink": "https://공식-공지",
  "tags": ["설문", "네이버페이"]
}
```

- `endDate`가 지나면 자동으로 `마감`으로 표시됩니다(별도 삭제 불필요).
- `updatedAt`을 갱신하면 페이지 상단의 "데이터 기준" 표시가 바뀝니다.
- 공식 공지에 없는 값(마감 시각, 발표일 등)은 `null`로 두고 추정하지 않습니다.

## 로컬 실행

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 타입 검사 + 프로덕션 빌드
npm run start    # 프로덕션 서버
```

기본 빌드 산출물은 `.next` 입니다. 다른 폴더로 빌드해야 할 때는 `NEXT_DIST_DIR=.next-verify npm run build` 처럼 환경변수를 줍니다(기본값은 `.next`).

## 배포 (Vercel 무료)

1. Vercel에서 이 저장소를 Import 합니다.
2. Framework는 Next.js로 자동 인식됩니다. 환경변수는 필수 항목이 없습니다.
3. 배포 후 임시 도메인(`*.vercel.app`)이 발급됩니다.
4. 개인 도메인을 연결하면 `NEXT_PUBLIC_SITE_URL` 환경변수에 실제 도메인을 넣어 주세요. (sitemap·OG URL에 사용)

## 데이터 출처와 주의

이벤트 정보는 각 주최 기관이 공개한 공지를 기준으로 정리했습니다. 경품·일정은 기관 사정으로 변경되거나 조기 종료될 수 있으므로, 참여 전 공식 페이지에서 다시 확인해야 합니다. 이 저장소는 특정 기관과 제휴 관계가 없습니다.
