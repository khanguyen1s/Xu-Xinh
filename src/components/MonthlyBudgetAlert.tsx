import type { monthlyUsage } from "../services/budgetService.ts";

const money = (value: number) => value.toLocaleString("vi-VN") + "đ";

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
      <strong>Đã vượt ngân sách tháng {money(usage.excess)}</strong>
      <p>
        Đã dùng {money(usage.used)}, gồm {money(usage.spending)} chi tiêu và{" "}
        {money(usage.savings)} tiết kiệm &amp; đầu tư.
      </p>
    </div>
  );
}
