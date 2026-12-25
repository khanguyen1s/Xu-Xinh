import { MonthlyBudgetAlert } from "../components/MonthlyBudgetAlert.tsx";
import { useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  CreditCard,
  GraduationCap,
  HeartPulse,
  House,
  ListChecks,
  Motorbike,
  NotebookPen,
  PartyPopper,
  PiggyBank,
  Plus,
  RefreshCw,
  Shapes,
  ShoppingBag,
  Smartphone,
  Sparkles,
  TrendingUp,
  TriangleAlert,
  Utensils,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Body,
  BudgetRow,
  Button,
  CATEGORY_CHIP_COLORS,
  ChartTooltip,
  Display,
  ExpenseRow,
  Label,
  MascotXu,
  STITCH_ICONS,
  Title,
  cn,
} from "../components/ui/index.ts";
import {
  categoryBudgetStatus,
  getBudgetStatus,
  monthlyUsage,
} from "../services/budgetService.ts";
import {
  forecastMonth,
  isCountedInTotals,
  sumByCategory,
  totalSpending,
} from "../services/forecastService.ts";
import {
  DEFAULT_TASTE_TYPE,
  getSavedProfile,
} from "../services/tasteService.ts";
import {
  CATEGORIES,
  db,
  type Budget,
  type Category,
  type Expense,
  type SpendingType,
} from "../utils/db.ts";

// Trang Tổng quan theo Stitch (project 6161199684367079146): hai màn hình
// "Tổng quan — Trạng thái trống / Dữ liệu minh hoạ" (Máy tính + Điện thoại).
// Mọi con số tổng chi, ngân sách, dự báo và trạng thái vẫn lấy từ service
// thuần đã kiểm thử (forecastService, budgetService). Riêng chuỗi tích luỹ theo
// ngày cho biểu đồ đường được dẫn xuất ngay trong trang từ cùng danh sách khoản
// chi đã nạp và forecastMonth, không thêm số liệu ngoài service.

const VND_FORMATTER = new Intl.NumberFormat("vi-VN");
const PERCENT_FORMATTER = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 1,
});
const COMPACT_FORMATTER = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 1,
});

const CARD_BASE =
  "border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-elevation-2";

const BADGE_BASE =
  "gap-gutter-xs px-gutter-sm py-gutter-xs text-label-md inline-flex items-center rounded-full font-medium";

// Pill tối mờ trên nền gradient của thẻ tổng chi (theo Stitch).
const ON_GRADIENT_PILL =
  "bg-black/25 text-on-primary px-2.5 py-1 text-label-lg inline-flex w-fit items-center rounded-full font-bold tabular-nums backdrop-blur-sm";

const STATUS_CHIP_BASE =
  "gap-gutter-xs px-3 py-1.5 text-label-md inline-flex items-center rounded-full";

const STATUS_CHIP_IDLE =
  "border-outline-variant bg-surface-container-low text-on-surface-variant border font-medium";

const COUNT_UP_DURATION_MS = 600;

type ActiveBudgetStatus = "safe" | "warning" | "exceeded";

interface BudgetStatusReference {
  status: ActiveBudgetStatus;
  label: string;
  icon: LucideIcon;
  activeClassName: string;
}

const BUDGET_STATUS_REFERENCE: readonly BudgetStatusReference[] = [
  {
    status: "safe",
    label: "An toàn",
    icon: CircleCheck,
    activeClassName:
      "bg-success-container text-on-success-container ring-success font-semibold ring-2",
  },
  {
    status: "warning",
    label: "Sắp vượt",
    icon: TriangleAlert,
    activeClassName:
      "bg-warning-container text-on-warning-container ring-warning font-semibold ring-2",
  },
  {
    status: "exceeded",
    label: "Đã vượt",
    icon: CircleAlert,
    activeClassName:
      "bg-error-container text-on-error-container ring-error font-semibold ring-2",
  },
];

// Icon nhóm chi tiêu (giống ExpensesPage/BudgetPage) cho chip trong danh sách
// và các hàng khoản chi gần đây.
const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  "Nhà ở & Tiện ích": House,
  "Ăn uống & Nhu yếu phẩm": Utensils,
  "Di chuyển": Motorbike,
  "Sức khỏe": HeartPulse,
  "Học tập": GraduationCap,
  "Giải trí & Giao lưu": PartyPopper,
  "Gói đăng ký & Dịch vụ số": Smartphone,
  "Mua sắm & Phát sinh": ShoppingBag,
  Khác: Shapes,
  "Thanh toán nợ / Trả sau": CreditCard,
  "Tiết kiệm & Đầu tư": PiggyBank,
};

// Cảnh báo ngân sách dùng icon lấy từ bảng ánh xạ Stitch khi có tên tương ứng;
// nhóm không có trong bảng thì để BudgetRow tự dùng icon mặc định theo trạng thái.
const STITCH_CATEGORY_ICONS: Partial<Record<Category, LucideIcon>> = {
  "Nhà ở & Tiện ích": STITCH_ICONS.home,
  "Ăn uống & Nhu yếu phẩm": STITCH_ICONS.restaurant,
  "Di chuyển": STITCH_ICONS.two_wheeler,
  "Giải trí & Giao lưu": STITCH_ICONS.celebration,
  "Học tập": STITCH_ICONS.school,
  "Tiết kiệm & Đầu tư": STITCH_ICONS.savings,
};

interface OverviewData {
  expenses: Expense[];
  budget: Budget | null;
  tasteType: SpendingType;
}

interface DonutDatum {
  name: string;
  amount: number;
  percent: number;
  color: string;
}

interface CumulativePoint {
  day: number;
  actual: number | undefined;
  forecast: number;
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

// Tháng hiện tại theo lịch địa phương, dạng YYYY-MM.
function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
}

// "2026-12" -> "12/2026"
function formatMonthLabel(month: string): string {
  return `${month.slice(5, 7)}/${month.slice(0, 4)}`;
}

function formatVnd(amount: number): string {
  return `${VND_FORMATTER.format(amount)}đ`;
}

function formatPercent(part: number, whole: number): string {
  const percent = whole > 0 ? (part / whole) * 100 : 0;
  return `${PERCENT_FORMATTER.format(percent)}%`;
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

function formatDateLabel(date: string): string {
  const parts = date.split("-");
  if (parts.length !== 3) return date;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatTooltipValue(value: number | string): string {
  return typeof value === "number" ? formatVnd(value) : value;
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
function useCountUp(target: number): number {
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
// dự báo":
// - Thực tế: cộng dồn các khoản chi cùng tập nhóm được tính vào tổng/dự báo
//   (isCountedInTotals) theo ngày ghi trên khoản chi, chỉ vẽ tới ngày đã qua
//   (daysElapsed của forecastMonth) để không vẽ tương lai như đã xảy ra.
// - Dự báo: nội suy tuyến tính từ (0, 0) tới (daysInMonth, forecastedTotal).
//   Đầu mút cuối tháng đúng bằng forecastMonth().forecastedTotal; đây chỉ là
//   đường nhịp độ tham chiếu suy trực tiếp từ tổng dự báo đã có, không bịa
//   thêm số liệu ngày nào khác.
function buildCumulativeSeries(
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

// Badge dựng từ chính dữ liệu khoản chi, giống ExpensesPage: isFixed và source
// là hai trục độc lập nên một khoản có thể có nhiều badge.
function ExpenseBadges({ expense }: { expense: Expense }) {
  return (
    <>
      {expense.isFixed && (
        <span
          className={cn(BADGE_BASE, "bg-primary-soft text-on-primary-soft")}
        >
          <RefreshCw className="size-[14px] shrink-0" aria-hidden="true" />
          <span>Cố định</span>
        </span>
      )}
      {expense.source === "ai" && (
        <span
          className={cn(
            BADGE_BASE,
            "bg-surface-container-low text-on-surface-variant",
          )}
        >
          <Sparkles className="size-[14px] shrink-0" aria-hidden="true" />
          <span>AI</span>
        </span>
      )}
      {expense.source === "rule" && (
        <span
          className={cn(
            BADGE_BASE,
            "bg-warning-container text-on-warning-container",
          )}
        >
          <ListChecks className="size-[14px] shrink-0" aria-hidden="true" />
          <span>Quy tắc</span>
        </span>
      )}
      {expense.source === "user" && (
        <span
          className={cn(BADGE_BASE, "bg-surface-container text-on-surface")}
        >
          <NotebookPen className="size-[14px] shrink-0" aria-hidden="true" />
          <span>Bạn sửa</span>
        </span>
      )}
    </>
  );
}

// Tooltip biểu đồ đường: lọc bỏ điểm chưa có số thực tế (tương lai) và ghi rõ
// ngày vào tên mỗi dòng, vẫn dùng ChartTooltip chung của Feedback.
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

interface OverviewDashboardProps {
  month: string;
  data: OverviewData;
}

function OverviewDashboard({ month, data }: OverviewDashboardProps) {
  const navigate = useNavigate();
  const { expenses, budget, tasteType } = data;

  const monthNumber = Number(month.slice(5, 7));
  const total = totalSpending(expenses, month);
  const forecast = forecastMonth(expenses, month);

  const usage = budget ? monthlyUsage(expenses, budget) : null;
  const used = usage?.used ?? total;
  const budgetStatus = budget
    ? getBudgetStatus(used, budget.total, tasteType)
    : null;
  const spentPercent = budgetStatus?.spentPercent ?? null;
  const displayPercent =
    spentPercent === null ? null : Math.round(spentPercent);
  const clampedPercent =
    displayPercent === null ? 0 : Math.min(100, Math.max(0, displayPercent));
  const remaining = budget ? budget.total - used : 0;
  const remainingText =
    remaining >= 0
      ? `Còn lại ${formatVnd(remaining)}`
      : `Vượt ${formatVnd(-remaining)}`;
  const hasBudgetProgress = budget !== null && displayPercent !== null;
  const activeBudgetStatus: ActiveBudgetStatus | null =
    hasBudgetProgress &&
    budgetStatus !== null &&
    budgetStatus.status !== "no-budget"
      ? budgetStatus.status
      : null;

  // Số tiền lớn ở thẻ nổi bật và dự báo đếm tăng 600ms (tôn trọng reduced motion).
  const animatedUsed = useCountUp(used);
  const animatedForecast = useCountUp(forecast.forecastedTotal);

  // sumByCategory chỉ cộng các nhóm được tính vào tổng; bỏ nhóm chưa chi.
  const categoryTotals = sumByCategory(expenses, month);
  const breakdown = CATEGORIES.map((category) => ({
    category,
    amount: categoryTotals[category],
  }))
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const donutData: DonutDatum[] = breakdown.map((item) => ({
    name: item.category,
    amount: item.amount,
    percent: total > 0 ? (item.amount / total) * 100 : 0,
    color: CATEGORY_CHIP_COLORS[item.category].color,
  }));

  const donutAriaLabel =
    displayPercent !== null
      ? `Biểu đồ vành khuyên phân bổ chi tiêu theo nhóm, tổng ${formatVnd(total)}, ${displayPercent}% ngân sách`
      : `Biểu đồ vành khuyên phân bổ chi tiêu theo nhóm, tổng ${formatVnd(total)}`;

  // Chỉ vẽ biểu đồ tích luỹ khi có khoản chi tính vào tổng và đã qua ít nhất
  // một ngày; nếu không thì giữ văn bản dự báo hiện tại thay vì chart rỗng.
  const hasCumulativeChart = total > 0 && forecast.daysElapsed > 0;
  const cumulativeData = hasCumulativeChart
    ? buildCumulativeSeries(
        expenses,
        month,
        forecast.daysInMonth,
        forecast.daysElapsed,
        forecast.forecastedTotal,
      )
    : [];
  const cumulativeTicks = hasCumulativeChart
    ? Array.from(
        new Set([
          1,
          Math.max(2, Math.round(forecast.daysInMonth / 2)),
          forecast.daysInMonth,
        ]),
      ).sort((a, b) => a - b)
    : [];

  const warnings = budget
    ? categoryBudgetStatus(expenses, budget, tasteType, "alerts").filter(
        (item) =>
          item.status.status === "warning" || item.status.status === "exceeded",
      )
    : [];

  // Khoản chi gần đây: 5 khoản mới nhất trong tháng, ngày giảm dần rồi id
  // giảm dần (cùng quy tắc sắp xếp với expenseService.listExpenses).
  const recentExpenses = expenses
    .filter((expense) => expense.date.startsWith(month))
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return b.id - a.id;
    })
    .slice(0, 5);

  return (
    <div className="gap-gutter-lg grid grid-cols-12 items-stretch">
      <MonthlyBudgetAlert usage={usage} />
      {/* 1. Thẻ tổng chi tháng này — nền gradient thương hiệu, chấm bi */}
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
              {usage?.savings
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
                {budgetStatus && budgetStatus.thresholdPercent > 0 && (
                  <span
                    aria-hidden="true"
                    title={`Ngưỡng cảnh báo ${budgetStatus.thresholdPercent}%`}
                    className="border-primary bg-on-primary absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-sm"
                    style={{
                      left: `${Math.min(100, budgetStatus.thresholdPercent)}%`,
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
                className="focus-visible:ring-primary gap-gutter-sm bg-surface-container-lowest text-label-lg text-primary px-gutter-lg py-gutter-sm shadow-elevation-1 inline-flex min-h-[44px] items-center justify-center rounded-full font-medium transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <span>Đặt ngân sách</span>
                <ArrowRight
                  className="size-[18px] shrink-0"
                  aria-hidden="true"
                />
              </button>
            </div>
          )}
        </div>
      </article>

      {/* 2 & 3. Dự báo cả tháng + Trạng thái ngân sách */}
      <div className="gap-gutter-lg col-span-12 flex flex-col lg:col-span-5">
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
              <TrendingUp className="size-[22px] shrink-0" />
            </span>
          </div>
          <Body className="tabular-nums">
            Cố định {formatVnd(forecast.fixedTotal)} • Linh hoạt{" "}
            {formatVnd(forecast.flexibleUsed)}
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
                aria-label={`Biểu đồ đường chi tiêu tích luỹ so với dự báo trong tháng ${monthNumber}, thực tế ${formatVnd(total)} so với dự báo ${formatVnd(forecast.forecastedTotal)}`}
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
                      domain={[1, forecast.daysInMonth]}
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
                        forecast.daysElapsed <= 2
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

        <article
          aria-labelledby="overview-budget-title"
          className={cn(CARD_BASE, "gap-gutter-sm flex-1")}
        >
          <Title as="h2" size="md" id="overview-budget-title">
            Trạng thái ngân sách
          </Title>
          <div className="gap-gutter-xs flex flex-wrap items-center">
            {BUDGET_STATUS_REFERENCE.map((reference) => {
              const Icon = reference.icon;
              const isActive = activeBudgetStatus === reference.status;
              return (
                <span
                  key={reference.status}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    STATUS_CHIP_BASE,
                    isActive ? reference.activeClassName : STATUS_CHIP_IDLE,
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{reference.label}</span>
                  {isActive && displayPercent !== null && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {displayPercent}% ngân sách
                      </span>
                    </>
                  )}
                </span>
              );
            })}
          </div>
          {hasBudgetProgress && budget ? (
            <Body>
              Đã dùng {formatVnd(used)} trên ngân sách {formatVnd(budget.total)}
            </Body>
          ) : (
            <>
              <Body>Đặt ngân sách để nhận cảnh báo</Body>
              <div>
                <Button
                  variant="soft"
                  iconRight={ArrowRight}
                  onClick={() => navigate("/budget")}
                >
                  Đặt ngân sách
                </Button>
              </div>
            </>
          )}
        </article>
      </div>

      {/* 4. Cảnh báo ngân sách theo nhóm (chỉ hiện khi có nhóm sắp vượt/đã vượt) */}
      {warnings.length > 0 && (
        <section
          aria-labelledby="overview-warnings-title"
          className="gap-gutter-md col-span-12 flex flex-col"
        >
          <div className="gap-gutter-xs flex flex-col">
            <Title as="h2" id="overview-warnings-title">
              Cảnh báo ngân sách
            </Title>
            <Body>
              Một số nhóm chi đã chạm ngưỡng cảnh báo hoặc vượt hạn mức tháng
              này.
            </Body>
          </div>
          <div className="gap-gutter-md grid grid-cols-1 md:grid-cols-2">
            {warnings.map((item) => (
              <div
                key={item.category}
                className="shadow-elevation-2 h-full rounded-xl"
              >
                <BudgetRow
                  className="h-full"
                  status={item.status.status}
                  title={item.category}
                  spentText={formatVnd(item.spent)}
                  limitText={item.limit !== null ? formatVnd(item.limit) : null}
                  percent={
                    item.status.spentPercent === null
                      ? undefined
                      : Math.round(item.status.spentPercent)
                  }
                  label={item.status.label}
                  icon={STITCH_CATEGORY_ICONS[item.category]}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Phân bổ chi tiêu: biểu đồ vành khuyên + danh sách nhóm */}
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
                      content={
                        <ChartTooltip formatValue={formatTooltipValue} />
                      }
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
                        <Icon className="size-[18px] shrink-0" />
                      </span>
                      <span className="text-body-md text-on-surface min-w-0 font-normal break-words">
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

      {/* 6. Khoản chi gần đây */}
      <article
        aria-labelledby="overview-recent-title"
        className={cn(
          CARD_BASE,
          "gap-gutter-md col-span-12 h-full xl:col-span-6",
        )}
      >
        <header className="gap-gutter-sm border-outline-variant pb-gutter-xs flex items-center justify-between border-b">
          <Title as="h2" id="overview-recent-title">
            Khoản chi gần đây
          </Title>
          <Link
            to="/expenses"
            className="text-label-md text-primary focus-visible:ring-primary rounded-sm font-medium hover:underline focus-visible:ring-2 focus-visible:outline-none"
          >
            Xem tất cả
          </Link>
        </header>

        {recentExpenses.length === 0 ? (
          <div className="gap-gutter-md py-gutter-md flex flex-1 flex-col items-center justify-center text-center">
            <MascotXu variant="ngu" className="size-28 sm:size-32" />
            <div className="gap-gutter-sm flex flex-col items-center">
              <Body>Chưa có khoản chi gần đây.</Body>
              <Button
                variant="primary"
                iconLeft={Plus}
                onClick={() => navigate("/expenses")}
              >
                Thêm khoản chi
              </Button>
            </div>
          </div>
        ) : (
          <div className="gap-gutter-sm flex flex-col">
            {recentExpenses.map((expense) => (
              <ExpenseRow
                key={expense.id}
                description={expense.description}
                category={expense.category}
                date={formatDateLabel(expense.date)}
                amount={formatVnd(expense.amount)}
                icon={CATEGORY_ICONS[expense.category]}
                badges={<ExpenseBadges expense={expense} />}
                showActions={false}
              />
            ))}
          </div>
        )}
      </article>
    </div>
  );
}

export default function OverviewPage() {
  const navigate = useNavigate();
  const [month] = useState(currentMonth);

  const data = useLiveQuery<OverviewData>(async () => {
    const [expenses, budget, profile] = await Promise.all([
      db.expenses.toArray(),
      db.budgets.get(month),
      getSavedProfile(),
    ]);
    return {
      expenses,
      budget: budget ?? null,
      tasteType: profile?.type ?? DEFAULT_TASTE_TYPE,
    };
  }, [month]);

  return (
    <section
      aria-label="Tổng quan"
      className="gap-gutter-lg mx-auto flex w-full max-w-6xl flex-col"
    >
      <header className="gap-gutter-md flex flex-wrap items-center justify-between">
        <div className="gap-gutter-xs flex flex-col">
          <Display accent="quan">Tổng</Display>
          <Body size="lg" tone="muted">
            Tháng {formatMonthLabel(month)}
          </Body>
        </div>
        <Button
          variant="primary"
          iconLeft={Plus}
          iconRight={ArrowRight}
          onClick={() => navigate("/expenses")}
        >
          Thêm khoản chi
        </Button>
      </header>

      {data === undefined ? (
        <p
          role="status"
          className="text-body-md text-on-surface-variant font-normal"
        >
          Đang tải...
        </p>
      ) : (
        <OverviewDashboard month={month} data={data} />
      )}
    </section>
  );
}
