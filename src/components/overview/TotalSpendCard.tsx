import { useNavigate } from "react-router";
import { ArrowRight, Wallet } from "lucide-react";
import { cn } from "../ui/index.ts";
import { formatVnd } from "../../utils/format.ts";
import type { Budget } from "../../utils/db.ts";
import { ON_GRADIENT_PILL, useCountUp } from "./overviewHelpers.ts";

interface TotalSpendCardProps {
  used: number;
  budget: Budget | null;
  hasSavings: boolean;
  hasBudgetProgress: boolean;
  displayPercent: number | null;
  clampedPercent: number;
  remainingText: string;
  thresholdPercent: number | null;
}

export function TotalSpendCard({
  used,
  budget,
  hasSavings,
  hasBudgetProgress,
  displayPercent,
  clampedPercent,
  remainingText,
  thresholdPercent,
}: TotalSpendCardProps) {
  const navigate = useNavigate();
  const animatedUsed = useCountUp(used);

  return (
    <article
      aria-labelledby="overview-total-title"
      className="bg-primary from-primary-start to-primary-end text-on-primary p-gutter-lg gap-gutter-lg shadow-elevation-3-orange relative col-span-12 flex flex-col justify-between overflow-hidden rounded-2xl bg-linear-to-br lg:col-span-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in srgb, currentColor 28%, transparent) 1.5px, transparent 1.5px)",
          backgroundSize: "14px 14px",
        }}
      />
      <div className="gap-gutter-md relative z-10 flex items-start justify-between">
        <div className="gap-gutter-xs flex min-w-0 flex-col items-start">
          <h2
            id="overview-total-title"
            className={cn(ON_GRADIENT_PILL, "tracking-[0.06em] uppercase")}
          >
            {hasSavings
              ? "Đã dùng gồm tiết kiệm & đầu tư"
              : "Tổng chi tháng này"}
          </h2>
          <p className="text-display-lg-mobile sm:text-display-lg font-bold tracking-tight tabular-nums">
            {formatVnd(animatedUsed)}
            {budget ? (
              <span className="text-title-lg block font-medium opacity-80 sm:ml-2 sm:inline">
                {" "}
                / {formatVnd(budget.total)}
              </span>
            ) : null}
          </p>
          {!hasBudgetProgress && (
            <p className="text-body-md text-on-primary inline-flex w-fit items-center rounded-full bg-black/25 px-2.5 py-1 font-bold backdrop-blur-sm">
              Chưa thiết lập ngân sách
            </p>
          )}
        </div>
        <span
          className="bg-on-primary/20 text-on-primary inline-flex size-12 shrink-0 items-center justify-center rounded-2xl"
          aria-hidden="true"
        >
          <Wallet className="size-6 shrink-0" />
        </span>
      </div>
      <div className="gap-gutter-sm relative z-10 flex flex-col">
        {hasBudgetProgress ? (
          <>
            <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
              <span className={ON_GRADIENT_PILL}>
                {displayPercent}% ngân sách
              </span>
              <span className={ON_GRADIENT_PILL}>{remainingText}</span>
            </div>
            <div className="relative h-3 w-full">
              <div
                className="bg-on-primary/25 h-3 w-full overflow-hidden rounded-full"
                role="progressbar"
                aria-valuenow={clampedPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Tiến độ chi tiêu ${clampedPercent}%`}
              >
                <div
                  className="bg-on-primary h-full rounded-full"
                  style={{ width: `${clampedPercent}%` }}
                />
              </div>
              {thresholdPercent !== null && thresholdPercent > 0 && (
                <span
                  aria-hidden="true"
                  title={`Ngưỡng cảnh báo ${thresholdPercent}%`}
                  className="border-primary bg-on-primary absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-elevation-1"
                  style={{
                    left: `${Math.min(100, thresholdPercent)}%`,
                  }}
                />
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => navigate("/budget")}
              className="focus-visible:ring-primary gap-gutter-sm bg-surface-container-lowest text-label-lg text-primary px-gutter-lg py-gutter-sm shadow-elevation-1 inline-flex min-h-11 items-center justify-center rounded-full font-medium transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <span>Đặt ngân sách</span>
              <ArrowRight className="size-4.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
