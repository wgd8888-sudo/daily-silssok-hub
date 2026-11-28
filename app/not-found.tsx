import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-10 text-center">
      <p className="text-sm font-bold text-emerald-600">404</p>
      <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
        페이지를 찾을 수 없습니다
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        주소가 바뀌었거나 삭제된 페이지입니다. 아래에서 원하는 메뉴로 이동해
        주세요.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link
          href="/"
          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          홈으로
        </Link>
        <Link
          href="/quiz"
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          진행중 이벤트
        </Link>
        <Link
          href="/calc"
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          계산기
        </Link>
      </div>
    </div>
  );
}
