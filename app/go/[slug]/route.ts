import { NextResponse, after } from "next/server";
import { recordClick } from "@/lib/clicks";
import { findPickleInvite } from "@/lib/pickle";

/**
 * 피클 초대 링크 클릭 집계용 리다이렉트.
 *
 * 버튼은 외부 초대 주소 대신 `/go/pickle-1` 같은 이 경로를 가리킨다.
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

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const invite = findPickleInvite(slug);

  if (!invite) {
    return NextResponse.json(
      { error: "unknown_link", message: "없는 초대 링크입니다." },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  // 응답을 보낸 뒤에 집계한다. 이 호출이 실패해도 아래 리다이렉트는 그대로 나간다.
  try {
    after(async () => {
      await recordClick(slug);
    });
  } catch {
    // 집계는 부가 기능이므로 리다이렉트를 막지 않는다.
  }

  const response = NextResponse.redirect(invite.url, 307);
  response.headers.set("Cache-Control", "no-store, max-age=0");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
