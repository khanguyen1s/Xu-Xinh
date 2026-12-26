import { categorySchema } from "../schema/common.ts";
import { expenseInputSchema, type ExpenseInput } from "../schema/expense.ts";
import { db, type Category, type Expense } from "../utils/db.ts";
import { classifyExpense, recordCorrection } from "./classificationService.ts";

const NOT_FOUND_MESSAGE = "Không tìm thấy khoản chi";

// Sắp xếp ngày giảm dần rồi id giảm dần (khoản thêm sau cùng trong ngày lên
// trước) — dùng chung cho danh sách theo tháng và toàn bộ các tháng.
function sortNewestFirst(expenses: Expense[]): Expense[] {
  return expenses.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return b.id - a.id;
  });
}

// Danh sách khoản chi của một tháng "YYYY-MM": lọc theo tiền tố ngày, sắp xếp
// ngày giảm dần rồi id giảm dần (khoản thêm sau cùng trong ngày lên trước).
// Bảng có index `date`, nhưng truy vấn tiền tố theo tháng cần dựng khoảng
// [YYYY-MM-01, tháng sau) hoặc where("date").startsWith(month) — ở quy mô vài
// trăm khoản, đọc toàn bộ rồi lọc rõ ràng hơn và không đáng thêm độ phức tạp.
export async function listExpenses(month: string): Promise<Expense[]> {
  const all = await db.expenses.toArray();
  return sortNewestFirst(
    all.filter((expense) => expense.date.startsWith(month)),
  );
}

// Toàn bộ khoản chi của mọi tháng, cùng thứ tự với listExpenses. Dùng cho bộ
// lọc "Tất cả các tháng" ở trang Khoản chi.
export async function getAllExpenses(): Promise<Expense[]> {
  const all = await db.expenses.toArray();
  return sortNewestFirst(all);
}

// Thêm khoản chi: validate trước khi chạm DB hay gọi AI để lỗi nhập liệu
// (mô tả rỗng, số tiền âm...) ném ngay, không tốn lượt phân loại.
export async function addExpense(input: ExpenseInput): Promise<Expense> {
  const parsed = expenseInputSchema.parse(input);
  const cls = await classifyExpense(parsed.description);

  const fields: Omit<Expense, "id"> = {
    description: parsed.description,
    amount: parsed.amount,
    date: parsed.date,
    // Lựa chọn "Khoản cố định" của form thắng gợi ý isFixed của AI.
    isFixed: parsed.isFixed,
    category: cls.category,
    source: cls.source,
  };
  const id = await db.expenses.add(fields);
  return { ...fields, id };
}

// Sửa các trường của form. Validate trước khi đọc DB (lỗi nhập liệu không phụ
// thuộc tầng lưu trữ). Chỉ phân loại lại khi mô tả thực sự đổi (so sánh chuỗi
// sau khi trim); nếu mô tả giữ nguyên thì giữ nguyên nhóm/nguồn cũ để không
// ghi đè kết quả phân loại hay correction đã có. isFixed luôn lấy từ form.
export async function updateExpenseFields(
  id: number,
  input: ExpenseInput,
): Promise<Expense> {
  const parsed = expenseInputSchema.parse(input);
  const existing = await db.expenses.get(id);
  if (!existing) throw new Error(NOT_FOUND_MESSAGE);

  const descriptionChanged = parsed.description !== existing.description.trim();
  let category = existing.category;
  let source = existing.source;
  if (descriptionChanged) {
    const cls = await classifyExpense(parsed.description);
    category = cls.category;
    source = cls.source;
  }

  const updated: Expense = {
    ...existing,
    description: parsed.description,
    amount: parsed.amount,
    date: parsed.date,
    isFixed: parsed.isFixed,
    category,
    source,
  };
  await db.expenses.put(updated);
  return updated;
}

// Người dùng tự chọn lại nhóm: validate nhóm trước khi chạm DB, đánh dấu nguồn
// "user", lưu correction cho mô tả (để lần phân loại sau dùng luôn nhóm này)
// rồi cập nhật khoản chi.
export async function recategorizeExpense(
  id: number,
  category: Category,
): Promise<Expense> {
  const parsedCategory = categorySchema.parse(category);
  const existing = await db.expenses.get(id);
  if (!existing) throw new Error(NOT_FOUND_MESSAGE);

  const updated: Expense = {
    ...existing,
    category: parsedCategory,
    source: "user",
  };
  await recordCorrection(existing.description, parsedCategory);
  await db.expenses.put(updated);
  return updated;
}

export async function deleteExpense(id: number): Promise<void> {
  await db.expenses.delete(id);
}
