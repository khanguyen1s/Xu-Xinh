import { budgetSchema } from "../schema/budget.ts";
import { monthSchema } from "../schema/common.ts";
import { db, type Budget, type Expense } from "../utils/db.ts";
import { listExpenses } from "./expenseStorage.ts";
import { isCountedInTotals } from "./forecastService.ts";

// Lớp đọc/ghi ngân sách mỏng trên Dexie. Mọi hàm validate trước khi chạm DB
// để lỗi nhập liệu (tháng sai dạng, số tiền âm...) ném ngay với thông báo
// tiếng Việt từ schema, không phụ thuộc tầng lưu trữ.

export async function getBudget(month: string): Promise<Budget | null> {
  const parsedMonth = monthSchema.parse(month);
  return (await db.budgets.get(parsedMonth)) ?? null;
}

export async function saveBudget(budget: Budget): Promise<Budget> {
  const parsed = budgetSchema.parse(budget);
  await db.budgets.put(parsed);
  return parsed;
}

export async function deleteBudget(month: string): Promise<void> {
  const parsedMonth = monthSchema.parse(month);
  await db.budgets.delete(parsedMonth);
}

// Gemini có thể gợi ý từ chi tiêu thực tế ngay cả khi chưa đặt ngân sách.
export async function getBudgetWithExpenses(
  month: string,
  { includeWithoutBudget = false }: { includeWithoutBudget?: boolean } = {},
) {
  const budget = await getBudget(month);
  const expenses =
    budget || includeWithoutBudget ? await listExpenses(month) : [];
  return { budget, expenses };
}

// Dùng lại danh sách tháng đã đọc. Khi bằng tiền, giữ thứ tự id tăng
// như trước đây khi đọc bảng theo khoá chính.
export function selectFixedExpenses(expenses: readonly Expense[]): Expense[] {
  return expenses
    .filter((expense) => expense.isFixed && isCountedInTotals(expense.category))
    .sort((a, b) => b.amount - a.amount || a.id - b.id);
}

export async function listFixedExpenses(month: string): Promise<Expense[]> {
  const parsedMonth = monthSchema.parse(month);
  return selectFixedExpenses(await listExpenses(parsedMonth));
}
