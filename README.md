# 실속허브 (daily-silssok-hub)

**라이브 주소**: https://silssok.vercel.app (이전 주소 https://daily-silssok-hub.vercel.app 도 같은 배포를 가리킵니다)

매일 갱신되는 **공공기관 퀴즈·설문 경품**, **생활 계산기 4종**, **AI 구독·API 요금 비교**, **정부·지자체 지원금 가이드**, **생필품 핫딜 체크리스트**를 한곳에 모은 Next.js 사이트입니다.

- **비용 0원 구성**: Vercel Hobby(무료) + GitHub(무료). 유료 DB·외부 유료 API를 쓰지 않습니다.
- **정적 렌더링 + ISR**: `/`, `/quiz` 페이지는 `revalidate = 1800`(30분)으로 갱신되어 D-Day가 최신 상태로 유지됩니다.
- **데이터 파일 기반**: 이벤트 목록은 `data/quizzes.json`, AI 요금제는 `data/ai-plans.json` 하나만 고치면 해당 페이지 전체가 함께 갱신됩니다. GitHub Actions나 자동 루틴이 이 파일만 갱신해도 됩니다.
- **자율 실행 가드레일**: `npm run verify`가 스키마·계산 함수·공식 링크·개인정보·데이터 신선도를 검사합니다. 이 검사와 빌드를 통과하지 못하면 커밋·푸시하지 않습니다.

## 기술 스택

| 구분 | 사용 |
| --- | --- |
| 프레임워크 | Next.js 16 (App Router) + React 19 + TypeScript |
| 스타일 | Tailwind CSS 4 + Pretendard (jsDelivr CDN) |
| UI 프리미티브 | `clsx` + `tailwind-merge` 기반 `cn()` 유틸, shadcn/ui 스타일 Button·Card·Badge·Tabs·Slider·Accordion |
| 아이콘 | `lucide-react` |
| 차트 | `recharts` |
| 검증 | `zod` 스키마 + `vitest` 단위 테스트 |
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
| `/calc` | 단위가격 비교 · 예적금 실수령액 · 연봉 실수령액 · 최저임금 알바 급여(주휴수당) 계산기 (클라이언트 계산) |
| `/ai` | AI 구독·API 요금 비교 (용도 필터·월 비용 정렬·구독 vs API 계산기) + 무료 AI 개인 비서 피클 초대 링크 · 키링 추천인 코드 · 뮤즈(Muse) 초대 코드 |
| `/benefits` | 정부24·지역화폐·착한가격업소·에너지바우처·청년정책 가이드 |
| `/deals` | 핫딜 큐레이션 (카테고리 필터·검색·정렬, 기준가 카드, `/go/deal-*` 클릭 집계) + 결제 전 4단계 체크리스트 |
| `/about` | 사이트 소개·데이터 기준·운영 원칙 |
| `/privacy` | 개인정보처리방침 (쿠키·광고 고지 포함) |
| `/go/pickle-1`~`-6` | 피클 초대 링크 클릭 집계 후 307 리다이렉트 (`noindex`, `no-store`) |
| `/go/keyring-1`~`-4` | 키링(Keyring) 추천인 링크 클릭 집계 후 307 리다이렉트 (`noindex`, `no-store`) |
| `/go/muse-1`~`-2` | 뮤즈(Muse) 초대 코드 클릭 집계 후 `https://muse.ai/join` 307 리다이렉트 (`noindex`, `no-store`) |
| `/go/deal-<id>` | /deals 카드 클릭 집계 후 제휴 링크 → 사이트 안 페이지 → 쿠팡 검색 순으로 307 리다이렉트 |
| `/api/stats/clicks` | 초대 링크별 클릭 수 JSON (피클 `clicks` · 키링 `keyring` · 뮤즈 `muse` · 딜 `deals`) |
| `/sitemap.xml`, `/robots.txt` | 검색엔진용 자동 생성 |

## AI 요금제 데이터 갱신 방법

`data/ai-plans.json`의 `plans` 배열만 고치면 `/ai`의 표·카드·계산기와 홈의 AI 섹션이 함께 바뀝니다.

- `price`: 한국 결제 화면의 원화·부가세 포함 가격을 우선 적고, 달러 상품은 `currency: "USD"`로 그대로 둡니다. `note`에 부가세·세전 여부를 반드시 적습니다.
- `annualPrice`: 연간 결제가 있을 때만 넣고, 없으면 `null`입니다.
- `uses`: `chat`(일반 대화) · `cli`(CLI·코딩 에이전트) · `api`(API 키 발급) · `share`(가족·팀 공유) 중 해당 항목.
- `officialUrl`: 제공자별 공식 도메인만 허용됩니다(`lib/schemas.ts`의 `AI_PROVIDER_DOMAINS`). 추적·단축 링크는 검증에서 막힙니다.
- `verifiedAt`: 공식 페이지에서 가격을 확인한 날짜(`YYYY-MM-DD`). 이 값이 120일을 넘으면 `npm run verify`가 실패합니다.
- 판매가 끝난 플랜은 `status: "ended"`와 `statusNote`(근거)를 함께 적습니다.

## 검증과 자율 실행 가드레일

에이전트가 데이터를 고치고 배포까지 진행할 때는 아래 순서를 지킵니다.

```bash
npm run verify        # vitest 계산 함수 테스트 + Zod 스키마/무결성 검사
npm run typecheck     # tsc --noEmit
NEXT_DIST_DIR=.next-check npm run build
```

`npm run verify`가 검사하는 것:

1. **계산 함수 단위 테스트** — `lib/calculators.ts`의 단위가격·예적금(예금/적금)·연봉 실수령액·최저임금 알바 급여(주휴수당)·AI 구독 vs API 손익분기. 경계값(0, 음수, NaN, 기간 0, 부양가족 0, 주 15시간 경계) 포함. 클릭 집계(`lib/clicks.ts`)와 광고 슬롯 설정(`lib/ads.ts`)도 같은 테스트에 들어 있습니다.
2. **스키마 검증** — `data/quizzes.json`과 `data/ai-plans.json`의 필수 필드, `YYYY-MM-DD` 날짜, https 링크, 공지에 없는 값의 `null` 규칙, 중복 id, 날짜 순서.
3. **무결성** — `data/` 전체의 공식 링크 형식(https·단축 URL 금지), AI 제공자별 공식 도메인.
4. **개인정보** — 이메일·휴대전화·주민등록번호·운영자 이름 0건.
5. **신선도** — 확인일이 120일을 넘거나 미래 날짜이면 실패.

검증에 실패한 상태로는 커밋·푸시하지 않습니다. 데이터가 오래되어 실패하면 공식 페이지에서 값을 다시 확인해 `updatedAt`·`verifiedAt`을 갱신합니다.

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
npm run verify   # 계산 테스트 + 데이터 스키마·무결성 검사
npm run build    # 타입 검사 + 프로덕션 빌드
npm run start    # 프로덕션 서버
```

기본 빌드 산출물은 `.next` 입니다. 다른 폴더로 빌드해야 할 때는 `NEXT_DIST_DIR=.next-verify npm run build` 처럼 환경변수를 줍니다(기본값은 `.next`).

## 환경변수 (모두 선택)

값이 없으면 해당 기능만 조용히 꺼집니다. 사이트 동작에는 영향이 없습니다.
Vercel → Project → Settings → Environment Variables (Production) 에 넣고 Redeploy 합니다.

### 1. 초대·추천 링크 클릭 집계 (피클 `pickle-1~6` · 키링 `keyring-1~4`)

| 변수 | 설명 |
| --- | --- |
| `SILSSOK_SUPABASE_URL` | 개인 Supabase 주소 (`https://api-supabase.hycom.synology.me`) |
| `SILSSOK_SUPABASE_ANON_KEY` | 위 Supabase 의 anon 키 |

`/go/<slug>` 가 목적지로 307 리다이렉트하면서 기존 `api_unified_cache` 테이블의
`silssok:click:<slug>` 행 `raw.count` 를 +1 합니다. 새 테이블·유료 플랜 없이
지금 쓰는 테이블에 접두사가 붙은 행만 더합니다.

- 집계는 응답을 보낸 뒤(`after`)에 돌아서, Supabase 가 느리거나 죽어도 리다이렉트는
  그대로 나갑니다(요청 타임아웃 1.5초, 실패 시 조용히 건너뜀).
- 읽고-더해서-쓰기 방식이라 같은 순간의 두 클릭이 한 번으로 겹칠 수 있습니다(참고용 수치).
- 현재 값: `GET /api/stats/clicks`
- 변수가 없으면 `{"ok":false,"configured":false,...}` 를 돌려줍니다.

### 2. 광고 슬롯 (`components/ads/AdSlot.tsx`)

| 변수 | 네트워크 |
| --- | --- |
| `NEXT_PUBLIC_ADSTERRA_NATIVE_URL`, `NEXT_PUBLIC_ADSTERRA_CONTAINER_ID` | Adsterra 네이티브 배너 |
| `NEXT_PUBLIC_ADSENSE_CLIENT`, `NEXT_PUBLIC_ADSENSE_SLOT` | Google AdSense |
| `NEXT_PUBLIC_MONETAG_TAG` (존 ID), `NEXT_PUBLIC_MONETAG_SCRIPT` (선택) | Monetag |

- 값이 하나도 없으면 슬롯을 **렌더링하지 않습니다**(빈 박스·여백 없음). 코드 수정 없이
  환경변수만 넣고 다시 배포하면 그 자리에 광고가 붙습니다.
- 여러 네트워크가 동시에 설정되면 Adsterra → AdSense → Monetag 순으로 하나만 씁니다.
- 형식이 틀린 값(퍼블리셔 ID 오타, http 주소)은 무시합니다(`lib/ads.ts`).
- Monetag 태그는 오버레이형이라 자리(box) 없이 스크립트만 삽입합니다(발급된 설치 코드를 그대로 `lib/ads.ts`의 `monetagInstallCode()`로 만듭니다).

#### 지금 붙어 있는 광고 (2026-12-09)

| 항목 | 값 |
| --- | --- |
| 네트워크 | Monetag(`publishers.monetag.com`, 계정 `meta@brgr.app`) |
| 사이트 | `silssok.vercel.app` (site ID `3613762`, Verified) |
| 존 | `12455719` · In-Page Push (팝업·리다이렉트 없이 화면 모서리에 뜨는 배너형) |
| 설정 위치 | Vercel → Settings → Environment Variables → `NEXT_PUBLIC_MONETAG_TAG=12455719` (Production, Config) |
| 노출 페이지 | `/` · `/quiz` · `/calc` · `/deals` · `/ai` · `/3d` · `/benefits` · `/quiz/[id]` 상세 전체 (`<AdSlot />`가 페이지당 스크립트 한 번) |
| 소유확인 파일 | `public/sw.js` — Monetag가 내려준 서비스워커. **지우면 사이트 인증이 풀리므로 남겨 둡니다.** |

- Monetag 화면의 "Installation check"(선택 기능)는 계속 `Installation error`를 띄우지만, 실제 사이트에서는 `nap5k.com/tag.min.js`가 로드되고 광고가 떠서 지급 트래픽(`jhnwr.com/500/12455719`)까지 확인했습니다.
- 통계는 존을 만든 직후라 아직 쌓이지 않습니다. 며칠 뒤 `publishers.monetag.com` → Statistics에서 노출·수익을 봅니다.

## 배포 (Vercel 무료)

1. Vercel에서 이 저장소를 Import 합니다.
2. Framework는 Next.js로 자동 인식됩니다. 환경변수는 필수 항목이 없습니다(위 "환경변수" 절 참고).
3. 배포 후 임시 도메인(`*.vercel.app`)이 발급됩니다.
4. 개인 도메인을 연결하면 `NEXT_PUBLIC_SITE_URL` 환경변수에 실제 도메인을 넣어 주세요. (sitemap·OG URL에 사용)

## `/3d` 링크 재확인 방법

`lib/three-d.ts` 하나에 모아 둔다(데이터 JSON 이 아님 — 사람이 직접 열어 봐야 하는 링크라서).

1. `STL_PLATFORMS`·`PRINT_SHOPS`의 모든 주소를 열어 살아 있는지 보고, `STL_IDEAS`의 영어 검색어는
   **네 플랫폼에서 결과가 실제로 나오는지** 확인한다. 짧은 명사(`plant saucer`)는 MakerWorld 처럼
   0건이 되는 곳이 있으므로 `drip tray` 를 붙인 형태를 쓴다.
2. 링크를 확인한 날을 `THREE_D_VERIFIED_AT` 에, 출력 대행 업체의 요금·최소 주문·납기를 다시 읽은 날을
   `PRINT_SHOP_DETAILS_VERIFIED_AT` 에 적는다(둘은 다를 수 있고, sitemap `/3d` lastmod 는 앞의 값을 쓴다).
3. `THREE_D_VERIFIED_AT` 를 미루려면 `lib/three-d.test.ts` 의 상한 날짜도 같이 고친다 — 확인 없이
   날짜만 올리는 것을 막는 장치다.

## 데이터 출처와 주의

이벤트 정보는 각 주최 기관이 공개한 공지를 기준으로 정리했습니다. 경품·일정은 기관 사정으로 변경되거나 조기 종료될 수 있으므로, 참여 전 공식 페이지에서 다시 확인해야 합니다. 이 저장소는 특정 기관과 제휴 관계가 없습니다.
