import { NextResponse, after } from "next/server";
import { recordClick } from "@/lib/clicks";
import { dealsData } from "@/lib/data";
import { dealTargetUrl, findDealByClickSlug } from "@/lib/deals";
import { findKeyringInvite } from "@/lib/keyring";
import { findMuseInvite, MUSE_JOIN_URL } from "@/lib/muse";
import { findPickleInvite } from "@/lib/pickle";

/**
 * 클릭 집계용 리다이렉트.
 *
 * 네 종류의 링크가 이 경로를 거친다.
 *  - `/go/pickle-1` … 피클 초대 링크
 *  - `/go/keyring-1` … 키링(Keyring) 추천인 링크
 *  - `/go/muse-1` … 뮤즈(Muse) 초대 코드 — 두 코드 모두 같은 가입 주소로 간다
 *  - `/go/deal-paper-30roll` … /deals 큐레이션 카드
 *
 * 카드는 언제나 이 경로를 가리키므로, 제휴 링크(`partnerUrl`)를 채우지 않은
 * 상태에서도 클릭 수가 쌓이고, 나중에 URL 만 넣으면 같은 카드가 그대로 수익
 * 링크가 된다(HTML·데이터 수정 없이).
 *
 * 이 핸들러는 두 가지 일만 한다.
 *  1) 목적지로 307 리다이렉트 (항상, 어떤 경우에도)
 *  2) 응답을 보낸 뒤 카운터 +1 (lib/clicks.ts, 실패해도 조용히 넘어간다)
 *
 * 집계를 `after()` 로 미루는 이유는 Supabase 가 느리거나 죽어도 방문자의 이동을
 * 붙잡지 않기 위해서다. 집계가 실패하면 방문자는 아무 일도 겪지 않고, 숫자만
 * 오르지 않는다.
 */

export const runtime = "nodejs";
/** 요청마다 실행되어야 한다(정적 최적화로 응답이 굳으면 집계가 사라진다). */
export const dynamic = "force-dynamic";
export const revalidate = 0;

function redirectTo(url: string, slug: string) {
  // 응답을 보낸 뒤에 집계한다. 이 호출이 실패해도 아래 리다이렉트는 그대로 나간다.
  try {
    after(async () => {
      await recordClick(slug);
    });
  } catch {
    // 집계는 부가 기능이므로 리다이렉트를 막지 않는다.
  }

  const response = NextResponse.redirect(url, 307);
  response.headers.set("Cache-Control", "no-store, max-age=0");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

function notFound(message: string) {
  return NextResponse.json(
    { error: "unknown_link", message },
    { status: 404, headers: { "Cache-Control": "no-store" } },
  );
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  const invite = findPickleInvite(slug);
  if (invite) {
    return redirectTo(invite.url, slug);
  }

  const keyring = findKeyringInvite(slug);
  if (keyring) {
    return redirectTo(keyring.url, slug);
  }

  // 뮤즈는 코드가 초대장이라 목적지가 하나다. 그래도 코드별로 경로를 나눠 두어
  // 어느 코드 쪽 버튼이 눌리는지 클릭 집계에서 구분한다.
  const muse = findMuseInvite(slug);
  if (muse) {
    return redirectTo(MUSE_JOIN_URL, slug);
  }

  const deal = findDealByClickSlug(dealsData.curated.items, slug);
  if (deal) {
    // origin 은 내부 카드(`/quiz`)를 절대 주소로 바꿀 때만 쓴다.
    const target = dealTargetUrl(deal, new URL(request.url).origin);
    if (!target) {
      return notFound("이 딜 카드에는 아직 연결된 주소가 없습니다.");
    }
    return redirectTo(target.url, slug);
  }

  return notFound("없는 링크입니다.");
}
