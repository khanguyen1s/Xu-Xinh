import { CATEGORIES, type Category } from "../utils/db.ts";

// Hai nhóm "Nợ & Tích lũy" không bao giờ cộng vào tổng chi tháng hay dự báo
// (Plan.md §5). Khoản mua trả sau được ghi ngay lúc mua nhưng chỉ theo dõi
// riêng, không làm phình tổng chi tiêu.
export const EXCLUDED_FROM_TOTALS: readonly Category[] = [
  "Tiết kiệm & Đầu tư",
  "Thanh toán nợ / Trả sau",
];

const EXCLUDED_SET: ReadonlySet<Category> = new Set(EXCLUDED_FROM_TOTALS);

export function isCountedInTotals(category: Category): boolean {
  return !EXCLUDED_SET.has(category);
}

// Dạng tối thiểu mà các phép tính thuần cần; Expense trong db.ts thỏa mãn.
export interface ExpenseLike {
  amount: number;
  date: string;
  category: Category;
  isFixed: boolean;
}

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATE_PREFIX_PATTERN = /^\d{4}-\d{2}/;

// Lấy "YYYY-MM" từ ngày "YYYY-MM-DD"; chặn tối thiểu dữ liệu sai dạng.
export function monthOf(date: string): string {
  if (!DATE_PREFIX_PATTERN.test(date)) {
    throw new Error(`Ngày không hợp lệ: ${date}`);
  }
  const month = date.slice(0, 7);
  if (!MONTH_PATTERN.test(month)) {
    throw new Error(`Ngày không hợp lệ: ${date}`);
  }
  return month;
}

// Số ngày thật của lịch (tính theo UTC để không phụ thuộc múi giờ máy chạy):
// 2026-02 -> 28, 2024-02 -> 29.
export function daysInMonth(month: string): number {
  if (!MONTH_PATTERN.test(month)) {
    throw new Error(`Tháng không hợp lệ: ${month}`);
  }
  const [yearText, monthText] = month.split("-");
  const year = Number(yearText);
  const monthNumber = Number(monthText);
  // Ngày 0 của tháng kế tiếp = ngày cuối cùng của tháng này.
  return new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
}

export type CategoryTotals = Readonly<Record<Category, number>>;

function emptyCategoryTotals(): Record<Category, number> {
  const totals = {} as Record<Category, number>;
  for (const category of CATEGORIES) {
    totals[category] = 0;
  }
  return totals;
}

// Cộng tiền theo từng nhóm cấp 2 trong đúng tháng `month`, mặc định chỉ tính các nhóm
// được cộng vào tổng. Thẻ ngân sách theo dõi thêm tiền tiết kiệm.
export function sumByCategory(
  expenses: readonly ExpenseLike[],
  month: string,
  scope: "spending" | "budget" = "spending",
): Record<Category, number> {
  const totals = emptyCategoryTotals();
  for (const expense of expenses) {
    const trackSavings =
      scope === "budget" && expense.category === "Tiết kiệm & Đầu tư";
    if (!trackSavings && !isCountedInTotals(expense.category)) continue;
    if (monthOf(expense.date) !== month) continue;
    totals[expense.category] += expense.amount;
  }
  return totals;
}

// Dùng được cả với số liệu ngân sách có chứa khoản tiết kiệm.
export function spendingFromTotals(totals: CategoryTotals): number {
  return CATEGORIES.reduce(
    (sum, category) =>
      isCountedInTotals(category) ? sum + totals[category] : sum,
    0,
  );
}

export function totalSpending(
  expenses: readonly ExpenseLike[],
  month: string,
): number {
  return spendingFromTotals(sumByCategory(expenses, month));
}

export interface ForecastResult {
  month: string;
  daysInMonth: number;
  daysElapsed: number;
  fixedTotal: number;
  flexibleUsed: number;
  forecastedTotal: number;
}

// Tháng "YYYY-MM" của một thời điểm, theo lịch địa phương.
function currentMonthOf(today: Date): string {
  const year = String(today.getFullYear()).padStart(4, "0");
  const month = String(today.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

// Dự báo cả tháng (Plan.md §5):
//   dự báo = khoản cố định + (chi linh hoạt đã dùng / số ngày đã qua) × số ngày trong tháng
// Chỉ tính các khoản thuộc tháng `month` và không thuộc nhóm bị loại.
// - Tháng đã qua: daysElapsed = cả tháng => dự báo = tổng chi thực tế.
// - Tháng tương lai: daysElapsed = 0, chưa có cơ sở suy ra chi linh hoạt
//   => dự báo = fixedTotal (không chia 0, không NaN).
// - Tháng hiện tại: daysElapsed = ngày trong tháng của `today`.
export function forecastMonth(
  expenses: readonly ExpenseLike[],
  month: string,
  today: Date = new Date(),
): ForecastResult {
  const monthDays = daysInMonth(month);
  const thisMonth = currentMonthOf(today);

  let daysElapsed: number;
  if (month < thisMonth) {
    daysElapsed = monthDays;
  } else if (month > thisMonth) {
    daysElapsed = 0;
  } else {
    daysElapsed = today.getDate();
  }

  let fixedTotal = 0;
  let flexibleUsed = 0;
  for (const expense of expenses) {
    if (!isCountedInTotals(expense.category)) continue;
    if (monthOf(expense.date) !== month) continue;
    if (expense.isFixed) {
      fixedTotal += expense.amount;
    } else {
      flexibleUsed += expense.amount;
    }
  }

  const forecastedTotal =
    daysElapsed === 0
      ? fixedTotal
      : Math.round(fixedTotal + (flexibleUsed / daysElapsed) * monthDays);

  return {
    month,
    daysInMonth: monthDays,
    daysElapsed,
    fixedTotal,
    flexibleUsed,
    forecastedTotal,
  };
}
