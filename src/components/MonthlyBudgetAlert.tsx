import { CircleAlert } from "lucide-react";
import type { monthlyUsage } from "../services/budgetService.ts";
import { MascotXu } from "./ui/MascotXu.tsx";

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
      className="bg-error-container text-on-error-container border-error/30 p-gutter-md gap-gutter-md shadow-elevation-2 col-span-full flex items-start rounded-2xl border"
    >
      <span
        className="bg-error text-on-error inline-flex size-10 shrink-0 items-center justify-center rounded-full"
        aria-hidden="true"
      >
        <CircleAlert className="size-5 shrink-0" />
      </span>
      <div className="gap-gutter-xs flex min-w-0 flex-1 flex-col">
        <strong className="text-title-md font-semibold">
          Đã vượt ngân sách tháng {money(usage.excess)}
        </strong>
        <p className="text-body-md font-normal">
          Đã dùng {money(usage.used)}, gồm {money(usage.spending)} chi tiêu và{" "}
          {money(usage.savings)} tiết kiệm &amp; đầu tư.
        </p>
      </div>
      <MascotXu variant="lo" className="size-14" />
    </div>
  );
}
