import { z } from "zod";
import { budgetSchema } from "./budget.ts";
import { correctionSchema } from "./correction.ts";
import { expenseSchema } from "./expense.ts";
import { profileSchema } from "./profile.ts";

export const lessonProgressSchema = z.object({
  lessonId: z.string().trim().min(1, "Thiếu mã bài học"),
  completedAt: z.iso.datetime(),
});
export type LessonProgressBackup = z.infer<typeof lessonProgressSchema>;

// File sao lưu (xuất/nhập JSON ở trang Cài đặt).
// lessonProgress có default [] để file backup cũ (chưa có trường này) vẫn
// nhập được — khi đó danh sách tiến độ coi như rỗng.
export const backupSchema = z.object({
  expenses: z.array(expenseSchema),
  budgets: z.array(budgetSchema),
  corrections: z.array(correctionSchema),
  profile: profileSchema.nullable(), // null khi chưa làm khảo sát
  lessonProgress: z.array(lessonProgressSchema).default([]),
});
export type BackupData = z.infer<typeof backupSchema>;
