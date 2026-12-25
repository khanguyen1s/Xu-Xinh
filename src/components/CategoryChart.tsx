import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Category } from "../utils/db.ts";
import { formatPercent, formatVnd } from "../utils/format.ts";

const COMPACT_FORMATTER = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 1,
});

// Nhãn ngắn trên trục X của biểu đồ cột (theo yêu cầu thiết kế).
const SHORT_CATEGORY_LABELS: Partial<Record<Category, string>> = {
  "Ăn uống & Nhu yếu phẩm": "Ăn uống",
  "Nhà ở & Tiện ích": "Nhà ở",
  "Giải trí & Giao lưu": "Giải trí",
  "Gói đăng ký & Dịch vụ số": "Đăng ký",
  "Mua sắm & Phát sinh": "Mua sắm",
};

interface CategoryDatum {
  name: string;
  fullName: Category;
  amount: number;
}

// Trục Y gọn: 500000 -> "500k", 1500000 -> "1,5tr", 0 -> "0".
function formatCompactVnd(value: number): string {
  if (value >= 1_000_000) {
    return `${COMPACT_FORMATTER.format(value / 1_000_000)}tr`;
  }
  if (value >= 1_000) {
    return `${COMPACT_FORMATTER.format(value / 1_000)}k`;
  }
  return String(value);
}

// Tooltip biểu đồ cột theo token màu của ứng dụng.
interface CategoryTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: CategoryDatum }>;
  total: number;
}

function CategoryTooltip({ active, payload, total }: CategoryTooltipProps) {
  const datum = payload?.[0]?.payload;
  if (!active || !datum) return null;
  return (
    <div className="border-outline-variant bg-surface-container-lowest gap-gutter-xs p-gutter-sm flex flex-col rounded-lg border shadow-sm">
      <span className="text-label-md text-on-surface-variant font-medium">
        {datum.fullName}
      </span>
      <span className="text-title-md text-on-surface font-medium tabular-nums">
        {formatVnd(datum.amount)}
      </span>
      <span className="text-label-md text-on-surface-variant font-medium tabular-nums">
        {formatPercent(datum.amount, total)} tổng chi
      </span>
    </div>
  );
}

interface CategoryChartProps {
  breakdown: { category: Category; amount: number }[];
  total: number;
}

export default function CategoryChart({
  breakdown,
  total,
}: CategoryChartProps) {
  const chartData: CategoryDatum[] = breakdown.map((item) => ({
    name: SHORT_CATEGORY_LABELS[item.category] ?? item.category,
    fullName: item.category,
    amount: item.amount,
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart
        data={chartData}
        margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
      >
        <defs>
          <linearGradient id="xuBrandGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary-start)" />
            <stop offset="100%" stopColor="var(--color-primary-end)" />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--color-outline-variant)" />
        <XAxis
          dataKey="name"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tick={{
            fill: "var(--color-on-surface-variant)",
            fontSize: 12,
          }}
        />
        <YAxis
          width={48}
          tickLine={false}
          axisLine={false}
          tickFormatter={formatCompactVnd}
          tick={{
            fill: "var(--color-on-surface-variant)",
            fontSize: 12,
          }}
        />
        <Tooltip
          cursor={{ fill: "var(--color-surface-container-low)" }}
          content={<CategoryTooltip total={total} />}
        />
        <Bar
          dataKey="amount"
          name="Chi tiêu"
          fill="url(#xuBrandGradient)"
          radius={[8, 8, 0, 0]}
          maxBarSize={64}
          animationDuration={300}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
