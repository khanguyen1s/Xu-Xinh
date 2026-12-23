import { clearAllKeys } from "./apiKey.ts";
import { backupSchema, type BackupData } from "../schema/backup.ts";
import { db } from "../utils/db.ts";

// Sao lưu gồm dữ liệu trong 5 bảng (kể cả tiến độ học), không chứa API key (Plan.md §6).
// File nhập được kiểm tra bằng zod và giới hạn kích thước trước khi ghi DB.

export const MAX_BACKUP_BYTES = 2 * 1024 * 1024;

export interface BackupCounts {
  expenses: number;
  budgets: number;
  corrections: number;
  profile: boolean;
  lessonProgress: number;
}

export async function buildBackup(): Promise<BackupData> {
  const [expenses, budgets, corrections, profile, lessonProgress] =
    await Promise.all([
      db.expenses.toArray(),
      db.budgets.toArray(),
      db.corrections.toArray(),
      db.profile.get("me"),
      db.lessonProgress.toArray(),
    ]);
  return {
    expenses,
    budgets,
    corrections,
    profile: profile ?? null,
    lessonProgress,
  };
}

// Validate bằng zod; ném ZodError nếu sai định dạng, chưa ghi gì vào DB
export function validateBackup(data: unknown): BackupData {
  return backupSchema.parse(data);
}

// Nhập bản sao lưu: validate xong mới thay toàn bộ dữ liệu trong transaction
export async function importBackup(data: unknown): Promise<BackupCounts> {
  const parsed = validateBackup(data);

  await db.transaction(
    "rw",
    [db.expenses, db.budgets, db.corrections, db.profile, db.lessonProgress],
    async () => {
      await db.expenses.clear();
      await db.budgets.clear();
      await db.corrections.clear();
      await db.profile.clear();
      await db.lessonProgress.clear();
      await db.expenses.bulkAdd(parsed.expenses);
      await db.budgets.bulkPut(parsed.budgets);
      await db.corrections.bulkPut(parsed.corrections);
      await db.lessonProgress.bulkPut(parsed.lessonProgress);
      if (parsed.profile) {
        await db.profile.put(parsed.profile);
      }
    },
  );

  return {
    expenses: parsed.expenses.length,
    budgets: parsed.budgets.length,
    corrections: parsed.corrections.length,
    profile: parsed.profile !== null,
    lessonProgress: parsed.lessonProgress.length,
  };
}

// Nhập từ nội dung file: chặn file quá lớn và JSON hỏng trước khi validate
export async function importBackupText(text: string): Promise<BackupCounts> {
  if (text.length > MAX_BACKUP_BYTES) {
    throw new Error("File sao lưu quá lớn");
  }
  let data: unknown;
  try {
    data = JSON.parse(text) as unknown;
  } catch {
    throw new Error("File sao lưu không phải JSON hợp lệ");
  }
  return importBackup(data);
}

export async function clearAllData(): Promise<{ keysCleared: boolean }> {
  await db.transaction(
    "rw",
    [db.expenses, db.budgets, db.corrections, db.profile, db.lessonProgress],
    async () => {
      await db.expenses.clear();
      await db.budgets.clear();
      await db.corrections.clear();
      await db.profile.clear();
      await db.lessonProgress.clear();
    },
  );
  return { keysCleared: clearAllKeys() };
}
