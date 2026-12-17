import { z } from "zod";
import { budgetSchema } from "./budget.ts";
import { correctionSchema } from "./correction.ts";
import { expenseSchema } from "./expense.ts";
import { profileSchema } from "./profile.ts";

// File sao lưu (xuất/nhập JSON ở trang Cài đặt)
export const backupSchema = z.object({
  expenses: z.array(expenseSchema),
  budgets: z.array(budgetSchema),
  corrections: z.array(correctionSchema),
  profile: profileSchema.nullable(), // null khi chưa làm khảo sát
});
export type BackupData = z.infer<typeof backupSchema>;
