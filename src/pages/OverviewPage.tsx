import { MonthlyBudgetAlert } from "../components/MonthlyBudgetAlert.tsx";
import { lazy, Suspense, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Link, useNavigate, useOutletContext } from "react-router";
import {
  ArrowRight,
  ChartColumn,
  CircleAlert,
  CircleCheck,
  Info,
  Plus,
  ReceiptText,
  TrendingUp,
  TriangleAlert,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { ExpenseBadges } from "../components/ExpenseBadges.tsx";
import { CATEGORY_ICONS } from "../components/ui/categoryIcons.ts";
import {
  currentMonth,
  formatDateLabel,
  formatMonthLabel,
  formatPercent,
  formatVnd,
} from "../utils/format.ts";
import { listExpenses } from "../services/expenseStorage.ts";
import {
  Body,
  BudgetRow,
  Button,
  Display,
  ExpenseRow,
  Label,
  STITCH_ICONS,
  Title,
  cn,
} from "../components/ui/index.ts";
import {
  usageFromTotals,
  categoryStatusFromTotals,
  getBudgetStatus,
  type BudgetStatus,
} from "../services/budgetService.ts";
import {
  forecastMonth,
  sumByCategory,
  spendingFromTotals,
  isCountedInTotals,
} from "../services/forecastService.ts";
import {
  CATEGORIES,
  db,
  type Budget,
  type Category,
  type Expense,
  type SpendingType,
} from "../utils/db.ts";

// Trang Tổng quan theo Stitch (project 6161199684367079146): hai màn hình
// "Tổng quan — Trạng thái trống / Dữ liệu minh hoạ" (Máy tính). Mọi con số đều
// lấy từ service thuần đã kiểm thử (forecastService, budgetService), không tự
// cộng lại tổng chi hay dự báo ở giao diện.

// Chỉ tải Recharts khi có chi tiêu để vẽ biểu đồ.
const CategoryChart = lazy(() => import("../components/CategoryChart.tsx"));

const CARD_BASE =
  "border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-sm";

const BADGE_BASE =
  "gap-gutter-xs px-gutter-sm py-gutter-xs text-label-md inline-flex items-center rounded-full font-medium";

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

const BUDGET_STATUS_VISUALS: Record<
  BudgetStatus,
  { icon: LucideIcon; badgeClassName: string }
> = {
  safe: {
    icon: CircleCheck,
    badgeClassName: "bg-success-container text-on-success-container",
  },
  warning: {
    icon: TriangleAlert,
    badgeClassName: "bg-warning-container text-on-warning-container",
  },
  exceeded: {
    icon: CircleAlert,
    badgeClassName: "bg-error-container text-on-error-container",
  },
  "no-budget": {
    icon: Info,
    badgeClassName:
      "bg-surface-container-low text-on-surface-variant border-outline-variant border",
  },
};

interface OverviewData {
  expenses: Expense[];
  budget: Budget | null;
}

interface OverviewDashboardProps {
  month: string;
  data: OverviewData;
}

function OverviewDashboard({ month, data }: OverviewDashboardProps) {
  const navigate = useNavigate();
  const { expenses, budget } = data;
  const tasteType = useOutletContext<SpendingType>();

  const monthNumber = Number(month.slice(5, 7));
  const totals = sumByCategory(expenses, month, "budget");
  const total = spendingFromTotals(totals);
  const forecast = forecastMonth(expenses, month);

  const usage = budget ? usageFromTotals(totals, budget) : null;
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
  const BudgetStatusIcon = budgetStatus
    ? BUDGET_STATUS_VISUALS[budgetStatus.status].icon
    : null;

  // Biểu đồ chỉ hiển thị chi tiêu, không bao gồm tiết kiệm và trả nợ.
  const breakdown = CATEGORIES.filter(isCountedInTotals)
    .map((category) => ({ category, amount: totals[category] }))
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const warnings = budget
    ? categoryStatusFromTotals(totals, budget, tasteType, "alerts").filter(
        (item) =>
          item.status.status === "warning" || item.status.status === "exceeded",
      )
    : [];

  const recentExpenses = expenses.slice(0, 5);

  const hasBudgetProgress = budget !== null && displayPercent !== null;

  return (
    <div className="gap-gutter-lg grid grid-cols-12 items-stretch">
      <MonthlyBudgetAlert usage={usage} />
      {/* 1. Thẻ tổng chi tháng này — nền gradient thương hiệu, chấm bi */}
      <article
        aria-labelledby="overview-total-title"
        className="bg-primary from-primary-start to-primary-end text-on-primary p-gutter-lg gap-gutter-lg relative col-span-12 flex flex-col justify-between overflow-hidden rounded-2xl bg-linear-to-br shadow-sm lg:col-span-7"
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
          <div className="gap-gutter-xs flex flex-col">
            <Label
              as="h2"
              size="lg"
              tone="on-primary"
              id="overview-total-title"
            >
              {usage?.savings
                ? "Đã dùng gồm tiết kiệm & đầu tư"
                : "Tổng chi tháng này"}
            </Label>
            <p className="text-headline-lg text-on-primary font-light tabular-nums">
              {formatVnd(used)}
              {budget ? (
                <span className="text-title-lg opacity-85">
                  {" "}
                  / {formatVnd(budget.total)}
                </span>
              ) : null}
            </p>
            {!hasBudgetProgress && (
              <p className="text-body-md text-on-primary font-normal opacity-90">
                Chưa thiết lập ngân sách
              </p>
            )}
          </div>
          <span
            className="bg-on-primary/20 text-on-primary inline-flex size-11 shrink-0 items-center justify-center rounded-full"
            aria-hidden="true"
          >
            <Wallet className="size-6 shrink-0" />
          </span>
        </div>
        <div className="gap-gutter-sm relative z-10 flex flex-col">
          {hasBudgetProgress ? (
            <>
              <div className="gap-gutter-sm text-label-lg text-on-primary flex items-center justify-between font-medium tabular-nums">
                <span>{displayPercent}% ngân sách</span>
                <span>{remainingText}</span>
              </div>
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
            </>
          ) : (
            <div className="flex items-center justify-start">
              <button
                type="button"
                onClick={() => navigate("/budget")}
                className="focus-visible:ring-primary gap-gutter-sm bg-surface-container-lowest text-label-lg text-primary px-gutter-lg py-gutter-sm inline-flex min-h-[44px] items-center justify-center rounded-full font-medium shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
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
          className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-md flex items-center justify-between rounded-2xl border shadow-sm"
        >
          <div className="gap-gutter-xs flex min-w-0 flex-col">
            <Label as="h2" size="lg" tone="muted" id="overview-forecast-title">
              Dự báo cả tháng
            </Label>
            <p className="text-headline-lg text-on-surface font-light tabular-nums">
              {formatVnd(forecast.forecastedTotal)}
            </p>
            <Body>
              Cố định {formatVnd(forecast.fixedTotal)} • Linh hoạt{" "}
              {formatVnd(forecast.flexibleUsed)}
            </Body>
          </div>
          <span
            className="bg-warning-container text-on-warning-container inline-flex size-11 shrink-0 items-center justify-center rounded-full"
            aria-hidden="true"
          >
            <TrendingUp className="size-[22px] shrink-0" />
          </span>
        </article>

        <article
          aria-labelledby="overview-budget-title"
          className={cn(CARD_BASE, "gap-gutter-sm flex-1")}
        >
          <Title as="h2" size="md" id="overview-budget-title">
            Trạng thái ngân sách
          </Title>
          {budgetStatus && BudgetStatusIcon && displayPercent !== null ? (
            <>
              <div className="gap-gutter-xs flex flex-wrap items-center">
                <span
                  className={cn(
                    BADGE_BASE,
                    BUDGET_STATUS_VISUALS[budgetStatus.status].badgeClassName,
                  )}
                >
                  <BudgetStatusIcon
                    className="size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{budgetStatus.label}</span>
                </span>
                <span
                  className={cn(
                    BADGE_BASE,
                    "bg-surface-container-low text-on-surface-variant border-outline-variant border tabular-nums",
                  )}
                >
                  {displayPercent}% ngân sách
                </span>
              </div>
              {budget && (
                <Body>
                  Đã dùng {formatVnd(used)} trên ngân sách{" "}
                  {formatVnd(budget.total)}
                </Body>
              )}
            </>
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
              <BudgetRow
                key={item.category}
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
            ))}
          </div>
        </section>
      )}

      {/* 5. Biểu đồ cột chi tiêu theo nhóm + danh sách phân bổ */}
      <article
        aria-labelledby="overview-chart-title"
        className={cn(CARD_BASE, "gap-gutter-lg col-span-12")}
      >
        <header className="gap-gutter-xs flex flex-col">
          <Title as="h2" id="overview-chart-title">
            Chi tiêu theo nhóm
          </Title>
          <Body>
            {total > 0
              ? `Phân bổ ${formatVnd(total)} trong tháng ${monthNumber}`
              : "Phân bổ theo từng nhóm chi tiêu"}
          </Body>
        </header>

        {total === 0 || breakdown.length === 0 ? (
          <div className="gap-gutter-md py-gutter-md flex flex-col items-center justify-center text-center">
            <span
              className="bg-surface-container-low text-on-surface-variant inline-flex size-12 shrink-0 items-center justify-center rounded-full"
              aria-hidden="true"
            >
              <ChartColumn className="size-6 shrink-0" />
            </span>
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
          <div className="gap-gutter-lg grid min-w-0 grid-cols-1 xl:grid-cols-12 xl:items-start">
            <div
              role="img"
              aria-label={`Biểu đồ cột chi tiêu theo nhóm, tổng ${formatVnd(total)} trong tháng ${monthNumber}`}
              className="min-w-0 xl:col-span-7"
            >
              <Suspense
                fallback={<div className="h-[260px]" aria-hidden="true" />}
              >
                <CategoryChart breakdown={breakdown} total={total} />
              </Suspense>
            </div>

            <ul
              aria-label="Tổng chi theo từng nhóm"
              className="gap-gutter-sm flex min-w-0 flex-col xl:col-span-5"
            >
              {breakdown.map((item) => {
                const Icon = CATEGORY_ICONS[item.category];
                return (
                  <li
                    key={item.category}
                    className="gap-gutter-sm flex items-center justify-between"
                  >
                    <div className="gap-gutter-sm flex min-w-0 items-center">
                      <span
                        className="bg-primary-soft text-on-primary-soft inline-flex size-8 shrink-0 items-center justify-center rounded-full"
                        aria-hidden="true"
                      >
                        <Icon className="size-[18px] shrink-0" />
                      </span>
                      <span className="text-body-md text-on-surface font-normal">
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
        className={cn(CARD_BASE, "gap-gutter-md col-span-12")}
      >
        <header className="gap-gutter-sm flex items-center justify-between">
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
          <div className="gap-gutter-sm py-gutter-md flex flex-col items-center justify-center text-center">
            <span
              className="bg-surface-container-low text-on-surface-variant inline-flex size-12 shrink-0 items-center justify-center rounded-full"
              aria-hidden="true"
            >
              <ReceiptText className="size-6 shrink-0" />
            </span>
            <Body>Chưa có khoản chi gần đây.</Body>
            <Button
              variant="primary"
              iconLeft={Plus}
              onClick={() => navigate("/expenses")}
            >
              Thêm khoản chi
            </Button>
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
    const [expenses, budget] = await Promise.all([
      listExpenses(month),
      db.budgets.get(month),
    ]);
    return {
      expenses,
      budget: budget ?? null,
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
