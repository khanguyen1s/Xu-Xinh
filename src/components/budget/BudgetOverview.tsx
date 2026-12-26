import { Pencil, PiggyBank, Trash2, Wallet } from "lucide-react";
import { MonthlyBudgetAlert } from "../MonthlyBudgetAlert.tsx";
import { CATEGORY_ICONS } from "../expenseMeta.tsx";
import { Body, BudgetRow, Title } from "../ui/index.ts";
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
import { PANEL_CLASSES, sumCategoryLimits } from "./budgetHelpers.ts";

interface BudgetOverviewProps {
  budget: Budget;
  expenses: Expense[];
  fixedExpenses: Expense[];
  tasteType: SpendingType;
  actionsDisabled?: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function BudgetOverview({
  budget,
  expenses,
  fixedExpenses,
  tasteType,
  actionsDisabled = false,
  onEdit,
  onDelete,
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
  const spentLine = `Đã chi: ${formatVnd(spentTotal)}${
    spentPercent !== null ? ` (${spentPercent}%)` : ""
  }`;
  const remainingLine =
    remaining >= 0
      ? `Còn lại: ${formatVnd(remaining)}`
      : `Vượt: ${formatVnd(-remaining)}`;

  const suggestion = savingSuggestion(budget.total, tasteType);
  const tasteLabel = TASTE_PROFILES[tasteType].label;

  // categoryBudgetStatus trả đủ 11 nhóm theo CATEGORIES kèm số đã chi; nhóm
  // chưa đặt hạn mức có limit null + trạng thái "no-budget".
  const categoryStatuses = categoryBudgetStatus(expenses, budget, tasteType);

  const allocatedTotal = sumCategoryLimits(budget.categoryLimits);
  const unallocated = budget.total - allocatedTotal;

  return (
    <>
      <div className="gap-gutter-lg grid grid-cols-1 lg:grid-cols-3">
        <article className="gap-gutter-md bg-primary from-primary-start to-primary-end p-gutter-lg text-on-primary relative flex flex-col justify-between overflow-hidden rounded-2xl bg-linear-to-br shadow-elevation-3-orange lg:col-span-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(color-mix(in srgb, currentColor 28%, transparent) 1.5px, transparent 1.5px)",
              backgroundSize: "14px 14px",
            }}
          />
          <header className="gap-gutter-sm relative z-10 flex flex-wrap items-start justify-between">
            <div className="gap-gutter-xs flex flex-col">
              <h2 className="text-title-lg text-on-primary font-medium">
                Tổng ngân sách tháng {monthLabel}
              </h2>
              <p className="text-label-md text-on-primary font-normal">
                Ngưỡng cảnh báo: {totalStatus.thresholdPercent}% ({tasteLabel})
              </p>
            </div>
            <div className="gap-gutter-xs flex flex-wrap items-center">
              <button
                type="button"
                onClick={onEdit}
                disabled={actionsDisabled}
                aria-label="Chỉnh sửa ngân sách"
                title="Chỉnh sửa ngân sách"
                className="text-label-lg text-on-primary bg-on-primary/15 hover:bg-on-primary/25 focus-visible:ring-on-primary focus-visible:ring-offset-primary-start inline-flex min-h-11 cursor-pointer items-center gap-gutter-xs rounded-full px-4 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Pencil className="size-4 shrink-0" aria-hidden="true" />
                <span>Chỉnh sửa ngân sách</span>
              </button>
              <button
                type="button"
                onClick={onDelete}
                disabled={actionsDisabled}
                aria-label="Xoá ngân sách"
                title="Xoá ngân sách"
                className="text-on-primary bg-on-primary/15 hover:bg-on-primary/25 focus-visible:ring-on-primary focus-visible:ring-offset-primary-start inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 className="size-4.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </header>
          <div className="gap-gutter-xs relative z-10 flex flex-col">
            <p className="text-headline-lg text-on-primary font-light tabular-nums">
              {formatVnd(budget.total)}
            </p>
            <p className="text-body-md text-on-primary font-normal tabular-nums">
              {spentLine}
            </p>
            <p className="text-body-md text-on-primary font-normal tabular-nums">
              {remainingLine}
            </p>
          </div>
        </article>
        <article className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-md shadow-elevation-2 flex flex-col justify-between rounded-2xl border">
          <header className="gap-gutter-sm flex items-start justify-between">
            <div>
              <h3 className="text-title-lg text-on-surface font-medium">
                Chưa phân bổ
              </h3>
              <p className="text-body-md text-on-surface-variant font-normal">
                Phần ngân sách chưa chia vào nhóm nào
              </p>
            </div>
          </header>
          <div className="gap-gutter-xs flex flex-col">
            <p
              className={`text-headline-lg font-light tabular-nums ${
                unallocated < 0 ? "text-error" : "text-on-surface"
              }`}
            >
              {formatVnd(unallocated)}
            </p>
          </div>
        </article>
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
          <span className="text-label-lg text-on-surface font-normal">
            Gợi ý trích tiết kiệm: {formatVnd(suggestion.amount)} (
            {suggestion.ratePercent}% theo khẩu vị {tasteLabel})
          </span>
        </div>
      )}

      <section aria-label="Ngân sách theo nhóm" className={PANEL_CLASSES}>
        <header className="gap-gutter-xs flex flex-col">
          <Title as="h2" size="lg">
            Ngân sách theo nhóm
          </Title>
          <Body>
            {categoryStatuses.length} nhóm chi tiêu • Đã phân bổ:{" "}
            {formatVnd(allocatedTotal)}
          </Body>
        </header>

        <div className="gap-gutter-md grid grid-cols-1 md:grid-cols-2">
          {categoryStatuses.map((item) => (
            <BudgetRow
              key={item.category}
              title={item.category}
              status={item.status.status}
              label={
                item.limit === null ? "Chưa đặt hạn mức" : item.status.label
              }
              spentText={formatVnd(item.spent)}
              limitText={item.limit === null ? null : formatVnd(item.limit)}
              percent={
                item.limit === null || item.status.spentPercent === null
                  ? undefined
                  : Math.round(item.status.spentPercent)
              }
              icon={CATEGORY_ICONS[item.category]}
            />
          ))}
        </div>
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
