import { useNavigate } from "react-router";
import { Plus } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  Body,
  Button,
  CATEGORY_CHIP_COLORS,
  ChartTooltip,
  Label,
  MascotXu,
  Title,
  cn,
} from "../ui/index.ts";
import { CATEGORY_ICONS } from "../expenseMeta.tsx";
import { formatPercent, formatVnd } from "../../utils/format.ts";
import type { Category } from "../../utils/db.ts";
import { CARD_BASE, type DonutDatum } from "./overviewHelpers.ts";

function formatTooltipValue(value: number | string): string {
  return typeof value === "number" ? formatVnd(value) : value;
}

interface BreakdownItem {
  category: Category;
  amount: number;
}

interface CategoryBreakdownCardProps {
  total: number;
  monthNumber: number;
  displayPercent: number | null;
  breakdown: readonly BreakdownItem[];
  donutData: DonutDatum[];
  donutAriaLabel: string;
}

export function CategoryBreakdownCard({
  total,
  monthNumber,
  displayPercent,
  breakdown,
  donutData,
  donutAriaLabel,
}: CategoryBreakdownCardProps) {
  const navigate = useNavigate();

  return (
    <article
      aria-labelledby="overview-chart-title"
      className={cn(CARD_BASE, "gap-gutter-lg col-span-12 xl:col-span-6")}
    >
      <header className="gap-gutter-xs flex flex-col">
        <Label size="md" tone="muted" className="tracking-[0.06em] uppercase">
          Phân bổ chi tiêu
        </Label>
        <Title as="h2" id="overview-chart-title">
          Chi tiêu theo nhóm
        </Title>
        <Body>
          {total > 0
            ? `Phân bổ ${formatVnd(total)} trong tháng ${monthNumber}`
            : "Phân bổ theo từng nhóm chi tiêu"}
        </Body>
      </header>

      {total === 0 || donutData.length === 0 ? (
        <div className="gap-gutter-md py-gutter-md flex flex-1 flex-col items-center justify-center text-center">
          <MascotXu variant="ngu" className="size-28 sm:size-32" />
          <Body>Chưa có dữ liệu nhóm chi tiêu nào.</Body>
          <Button
            variant="primary"
            iconLeft={Plus}
            onClick={() => navigate("/expenses")}
          >
            Thêm khoản chi
          </Button>
        </div>
      ) : (
        <div className="gap-gutter-md grid min-w-0 flex-1 grid-cols-1 items-center sm:grid-cols-12">
          <div className="flex items-center justify-center sm:col-span-5">
            <div
              role="img"
              aria-label={donutAriaLabel}
              className="relative aspect-square w-full max-w-44 shrink-0"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="amount"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="68%"
                    outerRadius="92%"
                    paddingAngle={2}
                    cornerRadius={4}
                    stroke="none"
                    startAngle={90}
                    endAngle={-270}
                    animationDuration={800}
                  >
                    {donutData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={<ChartTooltip formatValue={formatTooltipValue} />}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
                {displayPercent !== null ? (
                  <>
                    <span className="text-headline-lg text-on-surface leading-none font-bold tabular-nums">
                      {displayPercent}%
                    </span>
                    <span className="text-label-md text-on-surface-variant mt-1 tabular-nums">
                      {formatVnd(total)}
                    </span>
                  </>
                ) : (
                  <span className="text-title-md text-on-surface font-bold tabular-nums">
                    {formatVnd(total)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <ul
            aria-label="Tổng chi theo từng nhóm"
            className="divide-outline-variant flex min-w-0 flex-col divide-y sm:col-span-7"
          >
            {breakdown.map((item) => {
              const Icon = CATEGORY_ICONS[item.category];
              const chipColors = CATEGORY_CHIP_COLORS[item.category];
              return (
                <li
                  key={item.category}
                  className="gap-gutter-sm flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="gap-gutter-sm flex min-w-0 items-center">
                    <span
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: chipColors.background,
                        color: chipColors.color,
                      }}
                      aria-hidden="true"
                    >
                      <Icon className="size-4.5 shrink-0" />
                    </span>
                    <span className="text-body-md text-on-surface min-w-0 font-normal wrap-break-word">
                      {item.category}
                    </span>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="text-label-lg text-on-surface block font-medium tabular-nums">
                      {formatVnd(item.amount)}
                    </span>
                    <span className="text-label-md text-on-surface-variant block font-medium tabular-nums">
                      {formatPercent(item.amount, total)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </article>
  );
}
