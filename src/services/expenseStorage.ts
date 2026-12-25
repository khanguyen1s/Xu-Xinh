import { db, type Expense } from "../utils/db.ts";

// Lấy theo chỉ mục ngày. Khi trùng ngày, IndexedDB xếp theo khoá chính
// (id), nên đọc ngược sẽ cho ngày mới nhất rồi id lớn nhất trước.
export async function listExpenses(month: string): Promise<Expense[]> {
  return db.expenses.where("date").startsWith(month).reverse().toArray();
}
