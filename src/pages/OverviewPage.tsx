import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useNavigate } from "react-router";
import { ArrowRight, Plus } from "lucide-react";
import { MonthlyBudgetAlert } from "../components/MonthlyBudgetAlert.tsx";
import { BudgetStatusCard } from "../components/overview/BudgetStatusCard.tsx";
import { CategoryBreakdownCard } from "../components/overview/CategoryBreakdownCard.tsx";
import { CategoryWarningsSection } from "../components/overview/CategoryWarningsSection.tsx";
import { ForecastCard } from "../components/overview/ForecastCard.tsx";
import { RecentExpensesCard } from "../components/overview/RecentExpensesCard.tsx";
import { TotalSpendCard } from "../components/overview/TotalSpendCard.tsx";
import {
  buildCumulativeSeries,
  type ActiveBudgetStatus,
  type DonutDatum,
  type OverviewData,
} from "../components/overview/overviewHelpers.ts";
import {
  Body,
  Button,
  CATEGORY_CHIP_COLORS,
  Display,
} from "../components/ui/index.ts";
import {
  categoryBudgetStatus,
  getBudgetStatus,
  monthlyUsage,
} from "../services/budgetService.ts";
import {
  forecastMonth,
  sumByCategory,
  totalSpending,
} from "../services/forecastService.ts";
import {
  DEFAULT_TASTE_TYPE,
  getSavedProfile,
} from "../services/tasteService.ts";
import { CATEGORIES, db } from "../utils/db.ts";
import {
  currentMonth,
  formatMonthLabel,
  formatVnd,
} from "../utils/format.ts";

// Trang Tổng quan theo Stitch (project 6161199684367079146):
// Mọi con số tổng chi, ngân sách, dự báo và trạng thái lấy từ service thuần
// đã kiểm thử (forecastService, budgetService).

interface OverviewDashboardProps {
  month: string;
  data: OverviewData;
}

function OverviewDashboard({ month, data }: OverviewDashboardProps) {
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

      <TotalSpendCard
        used={used}
        budget={budget}
        hasSavings={Boolean(usage?.savings)}
        hasBudgetProgress={hasBudgetProgress}
        displayPercent={displayPercent}
        clampedPercent={clampedPercent}
        remainingText={remainingText}
        thresholdPercent={budgetStatus?.thresholdPercent ?? null}
      />

      <div className="gap-gutter-lg col-span-12 flex flex-col lg:col-span-5">
        <ForecastCard
          total={total}
          monthNumber={monthNumber}
          forecastedTotal={forecast.forecastedTotal}
          fixedTotal={forecast.fixedTotal}
          flexibleUsed={forecast.flexibleUsed}
          daysInMonth={forecast.daysInMonth}
          daysElapsed={forecast.daysElapsed}
          cumulativeData={cumulativeData}
          cumulativeTicks={cumulativeTicks}
        />

        <BudgetStatusCard
          activeBudgetStatus={activeBudgetStatus}
          hasBudgetProgress={hasBudgetProgress}
          displayPercent={displayPercent}
          used={used}
          budget={budget}
        />
      </div>

      <CategoryWarningsSection warnings={warnings} />

      <CategoryBreakdownCard
        total={total}
        monthNumber={monthNumber}
        displayPercent={displayPercent}
        breakdown={breakdown}
        donutData={donutData}
        donutAriaLabel={donutAriaLabel}
      />

      <RecentExpensesCard recentExpenses={recentExpenses} />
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
