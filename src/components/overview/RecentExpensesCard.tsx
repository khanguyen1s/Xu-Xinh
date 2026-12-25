import { Link, useNavigate } from "react-router";
import { Plus } from "lucide-react";
import { Body, Button, ExpenseRow, MascotXu, Title, cn } from "../ui/index.ts";
import { CATEGORY_ICONS, ExpenseBadges } from "../expenseMeta.tsx";
import { formatDateLabel, formatVnd } from "../../utils/format.ts";
import type { Expense } from "../../utils/db.ts";
import { CARD_BASE } from "./overviewHelpers.ts";

interface RecentExpensesCardProps {
  recentExpenses: readonly Expense[];
}

export function RecentExpensesCard({
  recentExpenses,
}: RecentExpensesCardProps) {
  const navigate = useNavigate();

  return (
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
  );
}
