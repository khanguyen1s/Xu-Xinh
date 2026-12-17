import { z } from "zod";
import {
  categorySchema,
  dateSchema,
  descriptionSchema,
  expenseSourceSchema,
  positiveAmountSchema,
} from "./common.ts";

// Bản ghi đầy đủ như trong DB / file sao lưu. id optional vì Dexie tự tăng
// (trước khi lưu chưa có id); type Expense đọc từ DB ở db.ts vẫn bắt buộc id.
export const expenseSchema = z.object({
  id: z.number().int().positive().optional(),
  description: descriptionSchema,
  amount: positiveAmountSchema,
  date: dateSchema,
  category: categorySchema,
  source: expenseSourceSchema,
  isFixed: z.boolean(),
});
export type Expense = z.infer<typeof expenseSchema>;

// Form thêm khoản chi: chưa có id/category/source (category do service phân
// loại). amount dùng coerce để nhận chuỗi từ <input> của form.
export const expenseInputSchema = z.object({
  description: descriptionSchema,
  amount: z.coerce
    .number({ error: "Số tiền không hợp lệ" })
    .int("Số tiền phải là số nguyên (đơn vị đồng)")
    .positive("Số tiền phải lớn hơn 0"),
  date: dateSchema,
  isFixed: z.boolean().default(false),
});
export type ExpenseInput = z.infer<typeof expenseInputSchema>;
