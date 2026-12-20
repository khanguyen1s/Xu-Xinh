import { db, type LessonProgress } from "../utils/db.ts";

// Lớp đọc/ghi tiến độ học bài mỏng trên Dexie. Mọi hàm validate trước khi chạm
// DB để lỗi nhập liệu ném ngay với thông báo tiếng Việt, không phụ thuộc tầng
// lưu trữ (giống budgetStorage). Dữ liệu chỉ nằm trong trình duyệt hiện tại,
// không có tài khoản — đúng phạm vi Plan.

const MISSING_LESSON_ID_MESSAGE = "Thiếu mã bài học";

function requireLessonId(lessonId: string): string {
  const trimmed = typeof lessonId === "string" ? lessonId.trim() : "";
  if (trimmed === "") {
    throw new Error(MISSING_LESSON_ID_MESSAGE);
  }
  return trimmed;
}

// Danh sách id các bài đã đánh dấu hoàn thành.
export async function getCompletedLessonIds(): Promise<string[]> {
  const rows = await db.lessonProgress.toArray();
  return rows.map((row) => row.lessonId);
}

// Đánh dấu một bài đã học (ghi đè thời điểm nếu đã có). Trả về bản ghi đã lưu.
export async function markLessonCompleted(
  lessonId: string,
): Promise<LessonProgress> {
  const trimmed = requireLessonId(lessonId);
  const progress: LessonProgress = {
    lessonId: trimmed,
    completedAt: new Date().toISOString(),
  };
  await db.lessonProgress.put(progress);
  return progress;
}

// Bỏ đánh dấu đã học. Bài chưa từng được đánh dấu thì không làm gì.
export async function unmarkLessonCompleted(lessonId: string): Promise<void> {
  const trimmed = requireLessonId(lessonId);
  await db.lessonProgress.delete(trimmed);
}
