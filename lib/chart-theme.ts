/** 차트 색상 팔레트 (라이트/다크 대응) */
export function chartColors(dark: boolean) {
  return {
    brand: dark ? "#34d399" : "#10b981",
    brandDeep: dark ? "#10b981" : "#059669",
    teal: dark ? "#2dd4bf" : "#14b8a6",
    zinc: dark ? "#52525b" : "#cbd5e1",
    zincSoft: dark ? "#27272a" : "#f4f4f5",
    rose: dark ? "#fb7185" : "#f43f5e",
    violet: dark ? "#a78bfa" : "#8b5cf6",
    sky: dark ? "#38bdf8" : "#0ea5e9",
    amber: dark ? "#fbbf24" : "#f59e0b",
    grid: dark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.07)",
    axis: dark ? "#a1a1aa" : "#71717a",
    surface: dark ? "#18181b" : "#ffffff",
    border: dark ? "rgba(255,255,255,0.1)" : "rgba(15,23,42,0.08)",
    text: dark ? "#e4e4e7" : "#27272a",
  };
}
