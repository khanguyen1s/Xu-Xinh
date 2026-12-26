import { CATEGORIES, type Category } from "../../utils/db.ts";
import { MONTH_PATTERN, formatVnd } from "../../utils/format.ts";

export const PANEL_CLASSES =
  "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-elevation-2";

export const MONTH_SELECT_CLASSES =
  "text-body-md text-on-surface border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary-soft min-h-11 w-full rounded-lg border font-normal tabular-nums transition-colors focus:ring-2 focus:outline-none";

export const TOTAL_BUDGET_ERROR =
  "Vui lòng nhập tổng ngân sách hợp lệ lớn hơn 0đ.";

const INTEGER_PATTERN = /^-?\d+$/;

export type FieldErrors = Partial<Record<"total" | Category, string>>;

export interface ParsedAmountField {
  value: number | null;
  error?: string;
}

export function emptyLimitInputs(): Record<Category, string> {
  const inputs = {} as Record<Category, string>;
  for (const category of CATEGORIES) {
    inputs[category] = "";
  }
  return inputs;
}

// Danh sách tháng cho select: hợp nhất tháng đã có ngân sách, tháng đã có
// khoản chi, tháng hiện tại và tháng đang chọn; mới nhất lên trước.
export function buildMonthOptions(
  budgetMonths: readonly string[],
  expenseMonths: readonly string[],
  currentMonth: string,
  selectedMonth: string,
): string[] {
  const months = new Set<string>();
  for (const month of [
    ...budgetMonths,
    ...expenseMonths,
    currentMonth,
    selectedMonth,
  ]) {
    if (MONTH_PATTERN.test(month)) months.add(month);
  }
  return Array.from(months).sort().reverse();
}

export function sumCategoryLimits(
  limits: Partial<Record<Category, number>>,
): number {
  return Object.values(limits).reduce<number>(
    (sum, limit) => sum + (limit ?? 0),
    0,
  );
}

export function groupOverTotalMessage(groupTotal: number): string {
  return `Tổng ngân sách các nhóm (${formatVnd(groupTotal)}) đang lớn hơn tổng ngân sách tháng. Vui lòng điều chỉnh lại hạn mức từng nhóm.`;
}

// Chuỗi rỗng = bỏ trống (không đặt hạn mức cho nhóm). Chuỗi khác chuyển sang
// số nguyên để budgetSchema kiểm tra tiếp (số âm...); chuỗi không phải số
// nguyên báo cùng câu với nonNegativeAmountSchema để tránh thông báo mặc định
// tiếng Anh của zod.
export function parseOptionalAmount(raw: string): ParsedAmountField {
  const trimmed = raw
    .trim()
    .replace(/^([0-9]{1,3})(?:\.[0-9]{3})+$/, (value) =>
      value.replaceAll(".", ""),
    );
  if (trimmed === "") return { value: null };
  if (!INTEGER_PATTERN.test(trimmed)) {
    return { value: null, error: "Số tiền phải là số nguyên (đơn vị đồng)" };
  }
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value)) {
    return { value: null, error: "Số tiền phải là số nguyên (đơn vị đồng)" };
  }
  return { value };
}
