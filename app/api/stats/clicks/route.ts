import { NextResponse } from "next/server";
import { readClickCounts } from "@/lib/clicks";
import { dealsData } from "@/lib/data";
import { dealClickSlug } from "@/lib/deals";
import { KEYRING_INVITE_LINKS } from "@/lib/keyring";
import { MUSE_INVITE_CODES } from "@/lib/muse";
import { PICKLE_INVITE_LINKS } from "@/lib/pickle";

/**
 * 클릭 수 조회 — `GET /api/stats/clicks`
 *
 * 집계 결과를 눈으로 확인하는 가장 가벼운 창구다. 외부에 공개해도 되는 숫자만
 * 담고(링크 이름·클릭 수·마지막 집계 시각), 주소·키는 절대 넣지 않는다.
 * Supabase 환경변수가 아직 없으면 200 + configured:false 로 답해, 배포 직후에도
 * "아직 설정 전"임을 바로 알 수 있게 한다.
 *
 * `clicks` 는 피클 초대(기존 형식 그대로), `keyring` 은 키링 추천인 링크의 클릭 수,
 * `muse` 는 뮤즈 초대 코드의 클릭 수, `deals` 는 /deals 카드의 클릭 수다.
 * /deals 페이지는 `deals` 를 읽어 '인기순' 정렬에만 쓴다(방문자에게는 5회
 * 이상일 때만 숫자를 보여 준다).
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const dealSlugs = dealsData.curated.items.map((item) => dealClickSlug(item.id));
  const counts = await readClickCounts([
    ...PICKLE_INVITE_LINKS.map((link) => link.slug),
    ...KEYRING_INVITE_LINKS.map((link) => link.slug),
    ...MUSE_INVITE_CODES.map((invite) => invite.slug),
    ...dealSlugs,
  ]);

  if (counts === null) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        message:
          "클릭 집계 저장소가 아직 연결되지 않았습니다(SILSSOK_SUPABASE_URL / SILSSOK_SUPABASE_ANON_KEY).",
        clicks: [],
        total: 0,
        keyring: [],
        keyringTotal: 0,
        muse: [],
        museTotal: 0,
        deals: [],
        dealTotal: 0,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }

  const clicks = counts
    .filter((count) => !count.slug.startsWith("deal-"))
    .flatMap((count) => {
      const invite = PICKLE_INVITE_LINKS.find((link) => link.slug === count.slug);
      if (!invite) return [];
      return [
        {
          slug: count.slug,
          label: invite.label,
          count: count.count,
          updatedAt: count.updatedAt,
        },
      ];
    });

  const keyring = counts
    .filter((count) => count.slug.startsWith("keyring-"))
    .flatMap((count) => {
      const link = KEYRING_INVITE_LINKS.find(
        (item) => item.slug === count.slug,
      );
      if (!link) return [];
      return [
        {
          slug: count.slug,
          label: link.label,
          code: link.code,
          count: count.count,
          updatedAt: count.updatedAt,
        },
      ];
    });

  const muse = counts
    .filter((count) => count.slug.startsWith("muse-"))
    .flatMap((count) => {
      const invite = MUSE_INVITE_CODES.find((item) => item.slug === count.slug);
      if (!invite) return [];
      return [
        {
          slug: count.slug,
          label: invite.label,
          code: invite.code,
          count: count.count,
          updatedAt: count.updatedAt,
        },
      ];
    });

  const deals = counts
    .filter((count) => count.slug.startsWith("deal-"))
    .flatMap((count) => {
      const id = count.slug.slice("deal-".length);
      const deal = dealsData.curated.items.find((item) => item.id === id);
      if (!deal) return [];
      return [
        {
          slug: count.slug,
          label: deal.title,
          count: count.count,
          updatedAt: count.updatedAt,
        },
      ];
    });

  return NextResponse.json(
    {
      ok: true,
      configured: true,
      total: clicks.reduce((sum, click) => sum + click.count, 0),
      clicks,
      keyringTotal: keyring.reduce((sum, click) => sum + click.count, 0),
      keyring,
      museTotal: muse.reduce((sum, click) => sum + click.count, 0),
      muse,
      dealTotal: deals.reduce((sum, click) => sum + click.count, 0),
      deals,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
