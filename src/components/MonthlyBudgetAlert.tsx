import type { monthlyUsage } from "../services/budgetService.ts";
import { formatVnd } from "../utils/format.ts";

export function MonthlyBudgetAlert({
  usage,
}: {
  usage: ReturnType<typeof monthlyUsage> | null;
}) {
  if (!usage || usage.excess <= 0) return null;
  return (
    <div
      role="alert"
      className="bg-error-container text-on-error-container p-gutter-md col-span-full rounded-xl"
    >
      <strong>Đã vượt ngân sách tháng {formatVnd(usage.excess)}</strong>
      <p>
        Đã dùng {formatVnd(usage.used)}, gồm {formatVnd(usage.spending)} chi
        tiêu và {formatVnd(usage.savings)} tiết kiệm &amp; đầu tư.
      </p>
    </div>
  );
}
