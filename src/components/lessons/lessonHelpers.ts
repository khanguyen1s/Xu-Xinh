import {
  BookOpen,
  ChartColumn,
  Coins,
  CreditCard,
  Landmark,
  Layers,
  Wallet,
} from "lucide-react";
import type { Lesson } from "../../services/lessonService.ts";
import type { SpendingType } from "../../utils/db.ts";

export const PANEL_CLASSES =
  "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-sm";

export const CHIP_CLASSES =
  "gap-gutter-xs px-gutter-sm py-gutter-xs text-label-md inline-flex items-center rounded-full font-medium";

// Nhãn chủ đề suy ra từ khẩu vị khi bài học chưa gắn categoryTags (bài mẫu).
const TASTE_TOPIC_LABELS: Record<SpendingType, string> = {
  saving: "Tiết kiệm",
  balanced: "Quản lý chi tiêu",
  relaxed: "Tiêu dùng thông minh",
};

export const TOPIC_ICONS: Record<string, typeof BookOpen> = {
  "Đầu tư": ChartColumn,
  "Kiến thức nền": BookOpen,
  OECD: Landmark,
  "Thanh toán": CreditCard,
  "Ngân sách": Wallet,
  "Tiết kiệm": Coins,
  "Phân bổ tiền": Layers,
};

// Chủ đề hiển thị trên thẻ bài học: ưu tiên nhóm chi tiêu thật (categoryTags),
// chưa có thì lấy theo khẩu vị đầu tiên của bài.
export function lessonTopic(lesson: Lesson): string {
  if (lesson.topic) return lesson.topic;
  const firstCategory = lesson.categoryTags[0];
  if (firstCategory) return firstCategory;
  const firstTaste = lesson.tasteTags[0];
  return firstTaste ? TASTE_TOPIC_LABELS[firstTaste] : "Bài học";
}

// Định dạng thời lượng âm thanh dạng m:ss (vd 1226 -> "20:26"); giá trị âm
// hoặc không hợp lệ quy về "0:00".
export function formatAudioTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return "0:00";
  const wholeSeconds = Math.floor(totalSeconds);
  const minutes = Math.floor(wholeSeconds / 60);
  const seconds = wholeSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
