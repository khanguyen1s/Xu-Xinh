import { budgetSchema } from "../schema/budget.ts";
import { monthSchema } from "../schema/common.ts";
import { db, type Budget, type Expense } from "../utils/db.ts";
import { isCountedInTotals, monthOf } from "./forecastService.ts";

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

// Khoản cố định của một tháng: đúng tháng, được đánh dấu isFixed và thuộc nhóm
// được cộng vào tổng (bỏ "Tiết kiệm & Đầu tư" và "Thanh toán nợ / Trả sau").
// Sắp xếp số tiền giảm dần để khoản lớn nhất lên trước.
// Bảng chỉ có vài trăm dòng nên đọc toàn bộ rồi lọc rõ ràng hơn là thêm index
// phức hợp — IndexedDB cũng không index được cờ boolean isFixed.
export async function listFixedExpenses(month: string): Promise<Expense[]> {
  const parsedMonth = monthSchema.parse(month);
  const all = await db.expenses.toArray();
  return all
    .filter(
      (expense) =>
        monthOf(expense.date) === parsedMonth &&
        expense.isFixed &&
        isCountedInTotals(expense.category),
    )
    .sort((a, b) => b.amount - a.amount);
}
