import { useEffect, useRef, useState } from "react";
import { isCountedInTotals } from "../../services/forecastService.ts";
import type { Budget, Expense, SpendingType } from "../../utils/db.ts";

export const CARD_BASE =
  "border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-elevation-2";

// Pill tối mờ trên nền gradient của thẻ tổng chi (theo Stitch).
export const ON_GRADIENT_PILL =
  "bg-black/25 text-on-primary px-2.5 py-1 text-label-lg inline-flex w-fit items-center rounded-full font-bold tabular-nums backdrop-blur-sm";

const COUNT_UP_DURATION_MS = 600;

export type ActiveBudgetStatus = "safe" | "warning" | "exceeded";

export interface OverviewData {
  expenses: Expense[];
  budget: Budget | null;
  tasteType: SpendingType;
}

export interface DonutDatum {
  name: string;
  amount: number;
  percent: number;
  color: string;
}

export interface CumulativePoint {
  day: number;
  actual: number | undefined;
  forecast: number;
}

// Bỏ qua đếm tăng khi người dùng bật giảm chuyển động, hoặc khi môi trường
// không có matchMedia (ví dụ jsdom) để luôn hiển thị đúng số cuối ngay.
function prefersReducedMotion(): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return true;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Đếm tăng 600ms ease-out theo token --motion-count-duration của Stitch.
export function useCountUp(target: number): number {
  const [reducedMotion] = useState(prefersReducedMotion);
  const [value, setValue] = useState(() =>
    prefersReducedMotion() ? target : 0,
  );
  const previousRef = useRef(prefersReducedMotion() ? target : 0);

  useEffect(() => {
    if (reducedMotion) return;
    const from = previousRef.current;
    if (from === target) return;

    let frame = 0;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / COUNT_UP_DURATION_MS);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(from + (target - from) * eased);
      previousRef.current = next;
      setValue(next);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion, target]);

  return reducedMotion ? target : value;
}

// Chuỗi tích luỹ theo ngày trong tháng cho biểu đồ "Chi tiêu tích luỹ so với
// dự báo".
export function buildCumulativeSeries(
  expenses: readonly Expense[],
  month: string,
  daysInMonth: number,
  daysElapsed: number,
  forecastedTotal: number,
): CumulativePoint[] {
  const dailySpending = new Array<number>(daysInMonth + 1).fill(0);
  for (const expense of expenses) {
    if (!isCountedInTotals(expense.category)) continue;
    if (!expense.date.startsWith(`${month}-`)) continue;
    const day = Number(expense.date.slice(8, 10));
    if (!Number.isInteger(day) || day < 1 || day > daysInMonth) continue;
    dailySpending[day] += expense.amount;
  }

  let runningActual = 0;
  const points: CumulativePoint[] = [];
  for (let day = 1; day <= daysInMonth; day += 1) {
    runningActual += dailySpending[day];
    points.push({
      day,
      actual: day <= daysElapsed ? runningActual : undefined,
      forecast: Math.round((forecastedTotal * day) / daysInMonth),
    });
  }
  return points;
}
