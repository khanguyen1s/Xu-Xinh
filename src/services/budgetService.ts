import {
  CATEGORIES,
  type Budget,
  type Category,
  type SpendingType,
} from "../utils/db.ts";
import {
  sumByCategory,
  type CategoryTotals,
  type ExpenseLike,
} from "./forecastService.ts";
import { TASTE_PROFILES } from "./tasteService.ts";

// Trạng thái ngân sách chỉ là phép tính thuần từ số đã chi và hạn mức; lớp
// đọc/ghi DB sẽ được thêm ở nhánh sau.
export type BudgetStatus = "safe" | "warning" | "exceeded" | "no-budget";

export interface BudgetStatusResult {
  status: BudgetStatus;
  label: string;
  ratio: number | null;
  spentPercent: number | null;
  thresholdPercent: number;
}

// Nhãn tiếng Việt luôn đi kèm biểu tượng ở giao diện, không tự vẽ icon.
const STATUS_LABELS: Record<BudgetStatus, string> = {
  safe: "An toàn",
  warning: "Sắp vượt",
  exceeded: "Đã vượt",
  "no-budget": "Chưa đặt ngân sách",
};

// Ngưỡng cảnh báo lấy theo khẩu vị: 90 (tiết kiệm) / 80 (cân bằng) /
// 70 (thoải mái) phần trăm.
export function getBudgetStatus(
  spent: number,
  limit: number | null | undefined,
  tasteType: SpendingType,
  mode: "balance" | "alerts" = "balance",
): BudgetStatusResult {
  const thresholdPercent = TASTE_PROFILES[tasteType].warningThresholdPercent;

  if (limit === null || limit === undefined || limit === 0) {
    return {
      status: "no-budget",
      label: STATUS_LABELS["no-budget"],
      ratio: null,
      spentPercent: null,
      thresholdPercent,
    };
  }

  const safeSpent = Math.max(0, spent);
  const ratio = safeSpent / limit;
  const spentPercent = ratio * 100;

  const status: BudgetStatus =
    safeSpent > limit
      ? "exceeded"
      : mode === "alerts" &&
          safeSpent < limit &&
          spentPercent >= thresholdPercent
        ? "warning"
        : "safe";

  return {
    status,
    label: STATUS_LABELS[status],
    ratio,
    spentPercent,
    thresholdPercent,
  };
}

// Gợi ý trích tiết kiệm từ tổng ngân sách tháng theo khẩu vị:
// 30% / 20% / 10%, làm tròn tới đồng.
export function savingSuggestion(
  monthlyBudgetTotal: number,
  tasteType: SpendingType,
): { ratePercent: number; amount: number } {
  const ratePercent = TASTE_PROFILES[tasteType].savingRatePercent;
  const total = Math.max(0, monthlyBudgetTotal);
  return {
    ratePercent,
    amount: Math.round((total * ratePercent) / 100),
  };
}

export interface CategoryBudgetStatus {
  category: Category;
  spent: number;
  limit: number | null;
  status: BudgetStatusResult;
}

// Trạng thái từng nhóm cấp 2 trong tháng của ngân sách, giữ đúng thứ tự
// CATEGORIES. Nhóm chưa đặt hạn mức -> limit null -> "no-budget". Tiền tiết kiệm
// hiện trên thẻ riêng và không cộng vào tổng chi tháng.
export function categoryBudgetStatus(
  expenses: readonly ExpenseLike[],
  budget: Budget,
  tasteType: SpendingType,
  mode: "balance" | "alerts" = "balance",
): CategoryBudgetStatus[] {
  const sums = sumByCategory(expenses, budget.month, "budget");
  return categoryStatusFromTotals(sums, budget, tasteType, mode);
}

export function categoryStatusFromTotals(
  sums: CategoryTotals,
  budget: Budget,
  tasteType: SpendingType,
  mode: "balance" | "alerts" = "balance",
): CategoryBudgetStatus[] {
  return CATEGORIES.map((category) => {
    const spent = sums[category];
    const limit = budget.categoryLimits[category] ?? null;
    return {
      category,
      spent,
      limit,
      status: getBudgetStatus(spent, limit, tasteType, mode),
    };
  });
}

// Chỉ tính tiền tiết kiệm thực tế, không cộng hạn mức hoặc số gợi ý.
export function monthlyUsage(expenses: readonly ExpenseLike[], budget: Budget) {
  const sums = sumByCategory(expenses, budget.month, "budget");
  return usageFromTotals(sums, budget);
}

export function usageFromTotals(sums: CategoryTotals, budget: Budget) {
  const used = Object.values(sums).reduce((sum, amount) => sum + amount, 0);
  const savings = sums["Tiết kiệm & Đầu tư"];
  return {
    used,
    savings,
    spending: used - savings,
    excess: Math.max(0, used - budget.total),
  };
}
