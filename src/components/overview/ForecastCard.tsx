import { TrendingUp } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Body, ChartTooltip, Label, cn } from "../ui/index.ts";
import { formatCompactVnd, formatVnd } from "../../utils/format.ts";
import {
  CARD_BASE,
  type CumulativePoint,
  useCountUp,
} from "./overviewHelpers.ts";

interface ForecastTooltipPayloadEntry {
  name?: string | number;
  value?: number | string | ReadonlyArray<number | string> | null;
}

interface ForecastTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<ForecastTooltipPayloadEntry>;
  label?: string | number;
}

function ForecastTooltip({ active, payload, label }: ForecastTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const dayLabel = label == null ? "" : String(label);
  const entries = payload.flatMap((entry) => {
    if (typeof entry.value !== "number") return [];
    const name = entry.name == null ? "Giá trị" : String(entry.name);
    return [
      {
        name: dayLabel === "" ? name : `${name} · ngày ${dayLabel}`,
        value: entry.value,
      },
    ];
  });
  if (entries.length === 0) return null;
  return (
    <ChartTooltip
      active
      payload={entries}
      formatValue={(value) => formatVnd(Number(value))}
    />
  );
}

interface ForecastCardProps {
  total: number;
  monthNumber: number;
  forecastedTotal: number;
  fixedTotal: number;
  flexibleUsed: number;
  daysInMonth: number;
  daysElapsed: number;
  cumulativeData: CumulativePoint[];
  cumulativeTicks: number[];
}

export function ForecastCard({
  total,
  monthNumber,
  forecastedTotal,
  fixedTotal,
  flexibleUsed,
  daysInMonth,
  daysElapsed,
  cumulativeData,
  cumulativeTicks,
}: ForecastCardProps) {
  const animatedForecast = useCountUp(forecastedTotal);
  const hasCumulativeChart = cumulativeData.length > 0;

  return (
    <article
      aria-labelledby="overview-forecast-title"
      className={cn(CARD_BASE, "gap-gutter-md flex-1")}
    >
      <div className="gap-gutter-md flex items-start justify-between">
        <div className="gap-gutter-xs flex min-w-0 flex-col">
          <Label
            as="h2"
            size="md"
            tone="muted"
            id="overview-forecast-title"
            className="tracking-[0.06em] uppercase"
          >
            Dự báo cả tháng
          </Label>
          <p className="text-display-lg-mobile sm:text-display-lg text-on-surface font-bold tabular-nums">
            {formatVnd(animatedForecast)}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex size-12 shrink-0 items-center justify-center rounded-2xl",
            total > 0
              ? "bg-warning-container text-on-warning-container"
              : "bg-surface-container-low text-on-surface-variant",
          )}
          aria-hidden="true"
        >
          <TrendingUp className="size-5.5 shrink-0" />
        </span>
      </div>
      <Body className="tabular-nums">
        Cố định {formatVnd(fixedTotal)} • Linh hoạt {formatVnd(flexibleUsed)}
      </Body>

      {hasCumulativeChart ? (
        <div className="bg-surface-container-low gap-gutter-sm px-gutter-md py-gutter-sm flex flex-col rounded-xl">
          <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
            <span className="text-label-md text-on-surface-variant font-medium tracking-[0.05em] uppercase">
              Chi tiêu tích luỹ so với dự báo
            </span>
            <div className="gap-gutter-sm flex shrink-0 items-center">
              <span className="gap-gutter-xs text-label-md text-on-surface-variant inline-flex items-center font-medium">
                <span
                  className="bg-primary h-0.5 w-3 rounded-full"
                  aria-hidden="true"
                />
                Thực tế
              </span>
              <span className="gap-gutter-xs text-label-md text-on-surface-variant inline-flex items-center font-medium">
                <span
                  className="border-outline w-3 border-t-2 border-dashed"
                  aria-hidden="true"
                />
                Dự báo
              </span>
            </div>
          </div>
          <div
            role="img"
            aria-label={`Biểu đồ đường chi tiêu tích luỹ so với dự báo trong tháng ${monthNumber}, thực tế ${formatVnd(total)} so với dự báo ${formatVnd(forecastedTotal)}`}
          >
            <ResponsiveContainer width="100%" height={104}>
              <LineChart
                data={cumulativeData}
                margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="var(--color-outline-variant)"
                />
                <XAxis
                  dataKey="day"
                  type="number"
                  domain={[1, daysInMonth]}
                  ticks={cumulativeTicks}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={6}
                  tick={{
                    fill: "var(--color-on-surface-variant)",
                    fontSize: 11,
                  }}
                  tickFormatter={(value: number) => String(value)}
                />
                <YAxis
                  width={44}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatCompactVnd}
                  tick={{
                    fill: "var(--color-on-surface-variant)",
                    fontSize: 11,
                  }}
                />
                <Tooltip
                  content={<ForecastTooltip />}
                  cursor={{ stroke: "var(--color-outline-variant)" }}
                />
                <Line
                  type="linear"
                  dataKey="actual"
                  name="Thực tế"
                  stroke="var(--color-primary)"
                  strokeWidth={2.5}
                  dot={
                    daysElapsed <= 2
                      ? {
                          r: 3,
                          fill: "var(--color-primary)",
                          strokeWidth: 0,
                        }
                      : false
                  }
                  activeDot={{
                    r: 4,
                    fill: "var(--color-primary)",
                    stroke: "var(--color-surface-container-lowest)",
                    strokeWidth: 2,
                  }}
                  connectNulls={false}
                  animationDuration={800}
                />
                <Line
                  type="linear"
                  dataKey="forecast"
                  name="Dự báo"
                  stroke="var(--color-outline)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                  activeDot={{
                    r: 3,
                    fill: "var(--color-outline)",
                    stroke: "var(--color-surface-container-lowest)",
                    strokeWidth: 2,
                  }}
                  animationDuration={800}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : null}
    </article>
  );
}
