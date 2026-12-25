import { CATEGORIES, type Category } from "../../utils/db.ts";

export const PANEL_CLASSES =
  "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-sm";

export const MONTH_INPUT_CLASSES =
  "text-body-md text-on-surface border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary-soft min-h-11 rounded-lg border font-normal tabular-nums transition-colors focus:ring-2 focus:outline-none";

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
