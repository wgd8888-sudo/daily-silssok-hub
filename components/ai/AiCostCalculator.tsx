"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Calculator,
  Check,
  Coins,
  Gauge,
  Info,
  Link2,
  TrendingDown,
  Wallet,
} from "lucide-react";
import type { AiPlan } from "@/lib/schemas";
import {
  AI_CALC_PRESETS,
  aiPlansData,
  approxMonthlyKrw,
  buildAiCalcQuery,
  formatMonthlyPrice,
  planMonthlyKrw,
  type AiCalcValues,
} from "@/lib/ai";
import {
  breakEvenTokensMillions,
  comparePlanVsApi,
  estimateApiCost,
} from "@/lib/calculators";
import { decimal, toNumber, won } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";
import { chartColors } from "@/lib/chart-theme";
import { SliderField } from "@/components/ui/SliderField";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { ChartFrame } from "@/components/charts/ChartFrame";
import { ChartTooltipBox } from "@/components/charts/ChartTooltip";
import { ResultActions } from "@/components/ui/ResultActions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function AiCostCalculator({
  plans,
  initialValues,
}: {
  plans: AiPlan[];
  /** 서버가 공유 링크 쿼리(?tokens=&rate=)에서 읽은 시작값 */
  initialValues?: Partial<AiCalcValues>;
}) {
  const { theme } = useTheme();
  const colors = chartColors(theme === "dark");
  const [tokens, setTokens] = useState(
    initialValues?.tokens ?? "20",
  );
  const [unitPrice, setUnitPrice] = useState(
    initialValues?.rate ?? String(aiPlansData.apiBaselineUsdPerMillionTokens),
  );

  const monthlyTokens = Math.max(0, toNumber(tokens));
  const usdPerMillion = Math.max(0, toNumber(unitPrice));
  const usdKrw = aiPlansData.fx.usdKrw;

  /**
   * 다른 프리셋 링크로 클라이언트 이동하면 서버가 새 쿼리를 props 로 내려 준다.
   * 그때만 계산기 값을 그 값으로 맞춘다.
   */
  useEffect(() => {
    if (initialValues?.tokens !== undefined) setTokens(initialValues.tokens);
    if (initialValues?.rate !== undefined) setUnitPrice(initialValues.rate);
    // initialValues 객체는 렌더마다 새로 만들어지므로 값만 의존성으로 본다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialValues?.tokens, initialValues?.rate]);

  /** 지금 값을 주소창에 반영해, 복사한 링크가 같은 계산을 열게 한다. */
  useEffect(() => {
    if (!urlSyncReady.current) {
      urlSyncReady.current = true;
      return;
    }
    const query = buildAiCalcQuery({ tokens, rate: unitPrice });
    const next = `${window.location.pathname}${query}${window.location.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next !== current) {
      window.history.replaceState(null, "", next);
    }
  }, [tokens, unitPrice]);

  const [linkCopied, setLinkCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** 첫 마운트 직후에는 URL 을 덮어쓰지 않고, 사용자가 값을 바꿄 때만 반영한다. */
  const urlSyncReady = useRef(false);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  async function copyShareLink() {
    const url = `${window.location.origin}/ai${buildAiCalcQuery({
      tokens,
      rate: unitPrice,
    })}#ai-calc`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const area = document.createElement("textarea");
      area.value = url;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setLinkCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setLinkCopied(false), 1800);
  }

  const api = estimateApiCost({
    monthlyTokensMillions: monthlyTokens,
    usdPerMillionTokens: usdPerMillion,
    usdKrw,
  });

  const rows = useMemo(
    () =>
      plans
        .filter((plan) => plan.status === "available")
        .map((plan) => {
          const monthlyKrw = planMonthlyKrw(plan, usdKrw);
          const comparison = comparePlanVsApi(monthlyKrw, {
            monthlyTokensMillions: monthlyTokens,
            usdPerMillionTokens: usdPerMillion,
            usdKrw,
          });
          return { plan, monthlyKrw, ...comparison };
        })
        .sort((a, b) => a.monthlyKrw - b.monthlyKrw),
    [plans, monthlyTokens, usdPerMillion, usdKrw],
  );

  const winner = useMemo(
    () =>
      rows.reduce<(typeof rows)[number] | null>(
        (best, row) =>
          !best || row.monthlyKrw < best.monthlyKrw ? row : best,
        null,
      ),
    [rows],
  );

  /** 이 사용량에서 API보다 싸게 쓸 수 있는 가장 비싼(=한도가 큰) 구독 */
  const bestAtThisUsage = useMemo(() => {
    const candidates = rows.filter((row) => row.cheaper === "plan");
    return candidates.length > 0
      ? candidates.reduce((best, row) =>
          row.monthlyKrw > best.monthlyKrw ? row : best,
        )
      : null;
  }, [rows]);

  const shortName: Record<string, string> = {
    "google-ai-pro": "Google Pro",
    "google-ai-ultra-5x": "Google Ultra 5x",
    "google-ai-ultra-20x": "Google Ultra 20x",
    "claude-pro": "Claude Pro",
    "claude-max": "Claude Max",
    "claude-ultra": "Claude Ultra",
    "chatgpt-plus": "ChatGPT Plus",
    "chatgpt-pro-100": "GPT Pro 100",
    "chatgpt-pro-200": "GPT Pro 200",
    "chatgpt-pro-500": "GPT Pro 500",
  };

  const chartData = rows
    .map((row) => ({
      name: shortName[row.plan.id] ?? row.plan.name,
      label: row.breakEvenTokensMillions
        ? `${
            row.breakEvenTokensMillions >= 10
              ? Math.round(row.breakEvenTokensMillions)
              : decimal(row.breakEvenTokensMillions, 1)
          }M`
        : "-",
      breakEven: row.breakEvenTokensMillions ?? 0,
      cheaperNow: row.cheaper === "plan",
      color:
        row.cheaper === "plan" ? colors.brand : colors.zinc,
    }))
    .sort((a, b) => a.breakEven - b.breakEven);

  const summary = [
    `[실속허브] AI 구독 vs API 비용 비교`,
    `• 월 사용량: ${decimal(monthlyTokens, 1)}백만 토큰`,
    `• API 혼합 단가: 100만 토큰당 $${decimal(usdPerMillion, 2)} (환율 ${usdKrw.toLocaleString("ko-KR")}원/달러)`,
    `• API로 쓸 때 월 비용: ${won(api.krw)} ($${decimal(api.usd, 2)})`,
    ...rows.map(
      (row) =>
        `• ${row.plan.name}: ${formatMonthlyPrice(row.plan)} → ${
          row.cheaper === "plan"
            ? `구독이 ${won(row.savingKrw)} 저렴`
            : `API가 ${won(Math.abs(row.savingKrw))} 저렴`
        }`,
    ),
    "※ 순수 토큰 비용만 비교한 참고값입니다. 구독에 포함된 앱·도구·이미지 기능은 별도 가치입니다.",
  ].join("\n");

  return (
    <section aria-labelledby="ai-calc-title" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="ai-calc-title"
            className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white"
          >
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-300">
              <Calculator className="h-4 w-4" aria-hidden />
            </span>
            구독 vs API, 뭐가 더 쌀까
          </h2>
          <p className="mt-1.5 text-[13px] text-zinc-500 dark:text-zinc-400">
            예상 월 사용량을 넣으면 본사 구독과 종량제 API의 손익분기를
            비교합니다.
          </p>
        </div>
        <Badge tone="outline">
          <Info className="h-3 w-3" aria-hidden />
          토큰 비용만 비교
        </Badge>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* 입력 */}
        <div className="space-y-5 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/40 sm:p-5">
          <div>
            <p className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
              사용량 프리셋
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {AI_CALC_PRESETS.map((preset) => {
                const active = monthlyTokens === preset.tokens;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setTokens(String(preset.tokens))}
                    aria-pressed={active}
                    title={preset.description}
                    className={cn(
                      "rounded-xl border px-2.5 py-1.5 text-[11.5px] font-bold transition",
                      active
                        ? "border-brand-500 bg-brand-50 text-brand-700 shadow-sm dark:border-brand-400/60 dark:bg-brand-500/15 dark:text-brand-200"
                        : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white",
                    )}
                  >
                    {preset.label}
                    <span className="ml-1 text-[10px] font-semibold opacity-70">
                      {preset.tokens}M
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-zinc-400">
              프리셋은 월 사용량만 바꾸고, API 단가·환율은 그대로 둡니다.
            </p>
          </div>

          <SliderField
            label="월 사용량"
            value={tokens}
            onChange={setTokens}
            unit="백만"
            min={0}
            max={300}
            step={1}
            hint="입력·출력 토큰을 합친 양"
          />
          <SliderField
            label="API 혼합 단가"
            value={unitPrice}
            onChange={setUnitPrice}
            unit="$"
            min={0}
            max={15}
            step={0.1}
            sliderMax={15}
            hint="100만 토큰당 (입출력 합산)"
          />

          <div className="rounded-xl border border-zinc-200/70 bg-white px-3 py-2.5 text-[11.5px] leading-relaxed text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
            <p className="font-semibold text-zinc-700 dark:text-zinc-200">
              단가를 정하는 기준
            </p>
            <p className="mt-1">
              예: GLM-5.3은 공식 종량제가 입력 $1.40·출력 $4.40(100만 토큰당)이라
              입력:출력 3:1이면 약 $2.15입니다. 프런티어 모델은 $10 이상이기도
              합니다.
            </p>
          </div>
        </div>

        {/* 결과 */}
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-2xl bg-zinc-900 p-5 text-white shadow-[var(--shadow-card)] dark:bg-zinc-900/90 dark:ring-1 dark:ring-white/10">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-violet-500/30 blur-3xl"
            />
            <div className="relative">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-violet-300">
                <Coins className="h-3.5 w-3.5" aria-hidden />
                API로 쓸 때 월 비용
              </p>
              <AnimatedNumber
                value={api.krw}
                format={(value) => won(value)}
                duration={0.45}
                className="mt-1 block text-[32px] font-extrabold leading-tight tracking-tight"
              />
              <p className="mt-1 text-[12.5px] text-zinc-400">
                ${decimal(api.usd, 2)} · 월 {decimal(monthlyTokens, 1)}백만 토큰
                × ${decimal(usdPerMillion, 2)}
              </p>

              <dl className="mt-4 grid grid-cols-2 gap-2 text-[12px]">
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                    <Wallet className="h-3 w-3" aria-hidden />
                    가장 싼 본사 구독
                  </dt>
                  <dd className="mt-0.5 font-bold">
                    {winner ? winner.plan.name : "-"}
                  </dd>
                  <dd className="text-[10.5px] text-zinc-400">
                    {winner ? formatMonthlyPrice(winner.plan) : ""}
                  </dd>
                </div>
                <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-inset ring-white/10">
                  <dt className="flex items-center gap-1 text-[10.5px] text-zinc-400">
                    <Gauge className="h-3 w-3" aria-hidden />
                    구독이 유리한 상한
                  </dt>
                  <dd className="mt-0.5 font-bold text-brand-300">
                    {bestAtThisUsage
                      ? `${bestAtThisUsage.plan.name}`
                      : "API 종량제"}
                  </dd>
                  <dd className="text-[10.5px] text-zinc-400">
                    {bestAtThisUsage
                      ? `여기까지는 ${won(bestAtThisUsage.savingKrw)} 저렴`
                      : "구독이 더 비쌈"}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <ResultActions
                  text={summary}
                  title="AI 구독 vs API 비용 비교"
                  variant="glass"
                />
                <Button variant="glass" size="sm" onClick={copyShareLink}>
                  {linkCopied ? (
                    <Check className="h-4 w-4 text-brand-300" aria-hidden />
                  ) : (
                    <Link2 className="h-4 w-4" aria-hidden />
                  )}
                  {linkCopied ? "링크 복사됨" : "이 조건 링크 복사"}
                </Button>
              </div>
              <p className="mt-2 text-[10.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                링크에는 지금 사용량·단가가 쿼리로 붙어, 받은 사람도 같은 계산을
                바로 열습니다.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 손익분기 차트 */}
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[13px] font-bold text-zinc-800 dark:text-zinc-100">
            <TrendingDown className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden />
            플랜별 손익분기 사용량
          </p>
          <p className="text-[10.5px] text-zinc-400">
            점선 오른쪽이면 구독, 왼쪽이면 API가 유리
          </p>
        </div>
        <ChartFrame
          height={Math.max(240, rows.length * 42)}
          label="AI 구독 플랜별 손익분기 토큰 사용량 막대 차트"
          className="mt-2"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 26, right: 52, bottom: 4, left: 4 }}
              barCategoryGap={8}
            >
              <CartesianGrid horizontal={false} stroke={colors.grid} />
              <XAxis
                type="number"
                tickFormatter={(value: number) => `${value}M`}
                axisLine={false}
                tickLine={false}
                tick={{ fill: colors.axis, fontSize: 10.5 }}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={104}
                axisLine={false}
                tickLine={false}
                tick={{ fill: colors.axis, fontSize: 10.5 }}
              />
              <Tooltip
                cursor={{ fill: colors.zincSoft }}
                content={
                  <ChartTooltipBox
                    dark={theme === "dark"}
                    formatter={(value) => `${decimal(value, 1)}백만 토큰`}
                  />
                }
              />
              <ReferenceLine
                x={monthlyTokens}
                stroke={colors.violet}
                strokeDasharray="4 4"
                label={{
                  value: `내 사용량 ${decimal(monthlyTokens, 0)}M`,
                  position: "top",
                  offset: 8,
                  fill: colors.violet,
                  fontSize: 10.5,
                  fontWeight: 700,
                }}
              />
              <Bar dataKey="breakEven" name="손익분기" radius={[4, 6, 6, 4]} barSize={14}>
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
                <LabelList
                  dataKey="label"
                  position="right"
                  fill={colors.text}
                  fontSize={10}
                  fontWeight={700}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>

      {/* 플랜별 판정 */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900/60">
        <table className="w-full text-[12.5px]">
          <caption className="sr-only">
            본사 구독 플랜별 월 비용과 손익분기 사용량, 현재 사용량에서의 판정
          </caption>
          <thead className="bg-zinc-50/80 text-[11px] text-zinc-500 dark:bg-zinc-800/40 dark:text-zinc-400">
            <tr>
              <th scope="col" className="px-3 py-2.5 text-left font-semibold">
                플랜
              </th>
              <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                월 비용
              </th>
              <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                손익분기
              </th>
              <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                이 사용량에서
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {rows.map((row) => (
              <tr key={row.plan.id}>
                <th scope="row" className="px-3 py-2.5 text-left">
                  <span className="block font-semibold text-zinc-800 dark:text-zinc-100">
                    {row.plan.name}
                  </span>
                  <span className="block text-[10.5px] font-medium text-zinc-400">
                    {row.plan.providerName}
                    {approxMonthlyKrw(row.plan)
                      ? ` · ${approxMonthlyKrw(row.plan)}`
                      : ""}
                  </span>
                </th>
                <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-zinc-800 dark:text-zinc-100">
                  {won(row.monthlyKrw)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums text-zinc-500 dark:text-zinc-400">
                  {row.breakEvenTokensMillions === null
                    ? "-"
                    : `${decimal(row.breakEvenTokensMillions, 1)}M`}
                </td>
                <td
                  className={cn(
                    "px-3 py-2.5 text-right font-bold tabular-nums",
                    row.cheaper === "plan"
                      ? "text-brand-700 dark:text-brand-300"
                      : "text-zinc-500 dark:text-zinc-400",
                  )}
                >
                  {row.cheaper === "plan"
                    ? `구독 ${won(row.savingKrw)}↓`
                    : row.cheaper === "api"
                      ? `API ${won(Math.abs(row.savingKrw))}↓`
                      : "비슷함"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] leading-relaxed text-zinc-400">
        손익분기 = 구독료 ÷ (100만 토큰당 단가 × 환율). 구독에는 채팅 앱·파일
        업로드·이미지 생성·에이전트 도구처럼 API 호출만으로는 대체되지 않는
        기능이 함께 들어 있어, 토큰 단가만으로 모든 가치를 비교할 수는
        없습니다.
      </p>
    </section>
  );
}
