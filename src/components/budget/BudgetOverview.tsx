import { PiggyBank, Wallet } from "lucide-react";
import { MonthlyBudgetAlert } from "../MonthlyBudgetAlert.tsx";
import { CATEGORY_ICONS } from "../expenseMeta.tsx";
import { Body, BudgetRow, Card, Label, Title } from "../ui/index.ts";
import {
  categoryBudgetStatus,
  getBudgetStatus,
  monthlyUsage,
  savingSuggestion,
} from "../../services/budgetService.ts";
import { TASTE_PROFILES } from "../../services/tasteService.ts";
import type { Budget, Expense, SpendingType } from "../../utils/db.ts";
import { formatMonthLabel, formatVnd } from "../../utils/format.ts";
import { PlanPreview } from "./PlanPreview.tsx";
import { PANEL_CLASSES } from "./budgetHelpers.ts";

interface BudgetOverviewProps {
  budget: Budget;
  expenses: Expense[];
  fixedExpenses: Expense[];
  tasteType: SpendingType;
}

export function BudgetOverview({
  budget,
  expenses,
  fixedExpenses,
  tasteType,
}: BudgetOverviewProps) {
  const monthLabel = formatMonthLabel(budget.month);
  const usage = monthlyUsage(expenses, budget);
  const spentTotal = usage.used;
  const totalStatus = getBudgetStatus(spentTotal, budget.total, tasteType);
  const spentPercent =
    totalStatus.spentPercent === null
      ? null
      : Math.round(totalStatus.spentPercent);
  const remaining = budget.total - spentTotal;
  const spentSummary = `Đã dùng ${formatVnd(spentTotal)}${
    spentPercent !== null ? ` (${spentPercent}%)` : ""
  }`;

  const suggestion = savingSuggestion(budget.total, tasteType);
  const tasteLabel = TASTE_PROFILES[tasteType].label;

  const categoryStatuses = categoryBudgetStatus(
    expenses,
    budget,
    tasteType,
  ).filter((item) => item.limit !== null);

  const allocatedTotal = Object.values(budget.categoryLimits).reduce<number>(
    (sum, limit) => sum + (limit ?? 0),
    0,
  );
  const unallocated = budget.total - allocatedTotal;

  return (
    <>
      <div className="gap-gutter-lg grid grid-cols-1 lg:grid-cols-3">
        <Card
          variant="featured-orange"
          className="lg:col-span-2"
          title={`Tổng ngân sách tháng ${monthLabel}`}
          value={formatVnd(budget.total)}
          description={
            remaining >= 0
              ? `${spentSummary} • Còn lại ${formatVnd(remaining)}`
              : `${spentSummary} • Vượt ${formatVnd(-remaining)}`
          }
          icon={Wallet}
        />
        <Card
          variant="elevated"
          badge={null}
          title="Chưa phân bổ"
          description="Phần ngân sách chưa chia vào nhóm nào"
          value={formatVnd(unallocated)}
          valueTone={unallocated < 0 ? "error" : "default"}
        />
      </div>

      <MonthlyBudgetAlert usage={usage} />
      <BudgetRow
        title={
          usage.savings
            ? "Ngân sách đã dùng (gồm tiết kiệm & đầu tư)"
            : "Tiến độ chi tiêu tháng"
        }
        status={totalStatus.status}
        label={totalStatus.label}
        spentText={formatVnd(spentTotal)}
        limitText={formatVnd(budget.total)}
        percent={spentPercent ?? undefined}
        icon={Wallet}
      />

      {budget.method ? (
        <PlanPreview method={budget.method} total={budget.total} />
      ) : (
        <div className="bg-surface-container-low px-gutter-md py-gutter-sm gap-gutter-sm flex items-center rounded-xl">
          <PiggyBank
            className="text-primary size-5 shrink-0"
            aria-hidden="true"
          />
          <Label size="lg" tone="default" className="font-normal">
            Gợi ý trích tiết kiệm: {formatVnd(suggestion.amount)} (
            {suggestion.ratePercent}% theo khẩu vị {tasteLabel})
          </Label>
        </div>
      )}

      <section aria-label="Ngân sách theo nhóm" className={PANEL_CLASSES}>
        <header className="gap-gutter-xs flex flex-col">
          <Title as="h2" size="lg">
            Ngân sách theo nhóm
          </Title>
          <Body>
            {categoryStatuses.length} nhóm có hạn mức trong tháng {monthLabel}
          </Body>
        </header>

        {categoryStatuses.length === 0 ? (
          <Body>
            Chưa đặt hạn mức cho nhóm nào. Chọn Sửa ngân sách để chia hạn mức
            theo từng nhóm.
          </Body>
        ) : (
          <div className="gap-gutter-md grid grid-cols-1 md:grid-cols-2">
            {categoryStatuses.map((item) => (
              <BudgetRow
                key={item.category}
                title={item.category}
                status={item.status.status}
                label={item.status.label}
                spentText={formatVnd(item.spent)}
                limitText={item.limit === null ? null : formatVnd(item.limit)}
                percent={
                  item.status.spentPercent === null
                    ? undefined
                    : Math.round(item.status.spentPercent)
                }
                icon={CATEGORY_ICONS[item.category]}
              />
            ))}
          </div>
        )}
      </section>

      <section aria-label="Khoản cố định trong tháng" className={PANEL_CLASSES}>
        <header className="gap-gutter-xs flex flex-col">
          <Title as="h2" size="lg">
            Khoản cố định trong tháng
          </Title>
          <Body>
            Các khoản lặp lại hằng tháng như tiền trọ, gói mạng, học phí.
          </Body>
        </header>

        {fixedExpenses.length === 0 ? (
          <Body>Chưa có khoản cố định nào trong tháng</Body>
        ) : (
          <ul className="gap-gutter-sm flex flex-col">
            {fixedExpenses.map((expense) => (
              <li
                key={expense.id}
                className="bg-surface-container-low px-gutter-md py-gutter-sm gap-gutter-sm flex items-center justify-between rounded-xl"
              >
                <span className="text-body-md text-on-surface font-normal">
                  {expense.description}
                </span>
                <span className="text-body-md text-on-surface shrink-0 font-medium tabular-nums">
                  {formatVnd(expense.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
