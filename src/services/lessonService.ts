import type { QuizQuestion } from "./lessonQuiz.ts";
import type { Category, SpendingType } from "../utils/db.ts";
import { TASTE_PROFILES } from "./tasteService.ts";

// Bài học tài chính cá nhân (nội dung sẽ nằm ở src/data/lessons.ts).
export type LessonBlock =
  | { kind: "text" | "sub" | "bullet"; text: string }
  | { kind: "table"; rows: string[][] };

export interface Lesson {
  topic?: string;
  sourceTitle?: string;
  source?: string;
  audio?: string;
  audioSeconds?: number;
  id: string;
  title: string;
  summary: string;
  sections: {
    heading: string;
    body: string;
    blocks?: LessonBlock[];
    quiz?: QuizQuestion[];
  }[];
  tasteTags: SpendingType[];
  categoryTags: Category[];
  minutes: number;
}

export interface LessonRecommendation {
  lesson: Lesson;
  score: number;
  reasons: string[];
  isPriorityForTaste: boolean;
  ai?: { reason: string; evidence?: string };
}

export interface RecommendLessonsOptions {
  tasteType: SpendingType;
  // Các nhóm đang ở trạng thái cảnh báo hoặc vượt ngân sách.
  overBudgetCategories?: readonly Category[];
  completedLessonIds?: ReadonlySet<string> | readonly string[];
}

// Trọng số chấm điểm (tất định, cộng dồn):
// - +3 nếu tiêu đề bài học trùng bài ưu tiên của khẩu vị
//   (TASTE_PROFILES[tasteType].priorityLesson).
// - +2 cho mỗi nhóm chi tiêu KHÁC NHAU trong categoryTags đang vượt/cảnh báo
//   ngân sách (trùng lặp trong categoryTags hay overBudgetCategories chỉ tính
//   một lần).
// - +1 nếu tasteTags có chứa khẩu vị hiện tại.
// - +0 khi đã hoàn thành: vẫn giữ trong danh sách kèm lý do "Đã hoàn thành",
//   không bị loại và không bị trừ điểm.
const PRIORITY_TITLE_SCORE = 3;
const OVER_BUDGET_CATEGORY_SCORE = 2;
const TASTE_MATCH_SCORE = 1;

function scoreLesson(
  lesson: Lesson,
  tasteType: SpendingType,
  overBudgetSet: ReadonlySet<Category>,
  completedIds: ReadonlySet<string>,
): LessonRecommendation {
  const profile = TASTE_PROFILES[tasteType];
  const isPriorityForTaste = lesson.title === profile.priorityLesson;
  let score = 0;
  const reasons: string[] = [];

  if (isPriorityForTaste) {
    score += PRIORITY_TITLE_SCORE;
    reasons.push(`Bài học ưu tiên cho khẩu vị ${profile.label}`);
  }

  if (lesson.tasteTags.includes(tasteType)) {
    score += TASTE_MATCH_SCORE;
    reasons.push(`Ưu tiên cho khẩu vị ${profile.label}`);
  }

  // Chỉ tính một lần cho mỗi nhóm khác nhau, dù categoryTags có lặp lại.
  const matchedCategories = new Set<Category>();
  for (const category of lesson.categoryTags) {
    if (overBudgetSet.has(category)) matchedCategories.add(category);
  }
  if (matchedCategories.size > 0) {
    score += OVER_BUDGET_CATEGORY_SCORE * matchedCategories.size;
    for (const category of matchedCategories) {
      reasons.push(`Nhóm ${category} đang vượt ngân sách`);
    }
  }

  if (completedIds.has(lesson.id)) {
    reasons.push("Đã hoàn thành");
  }

  return { lesson, score, reasons, isPriorityForTaste };
}

// So sánh chuỗi không phụ thuộc locale để kết quả tất định trong test.
function compareStrings(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

function compareRecommendations(
  a: LessonRecommendation,
  b: LessonRecommendation,
): number {
  if (a.score !== b.score) return b.score - a.score;
  if (a.lesson.minutes !== b.lesson.minutes) {
    return a.lesson.minutes - b.lesson.minutes;
  }
  const byTitle = compareStrings(a.lesson.title, b.lesson.title);
  if (byTitle !== 0) return byTitle;
  return compareStrings(a.lesson.id, b.lesson.id);
}

// Xếp hạng toàn bộ bài học theo khẩu vị, nhóm đang vượt ngân sách và trạng
// thái hoàn thành. Không sửa đổi mảng đầu vào; bài đã hoàn thành vẫn nằm
// trong kết quả để giao diện tự tách nhóm.
export function recommendLessons(
  lessons: readonly Lesson[],
  options: RecommendLessonsOptions,
): LessonRecommendation[] {
  const { tasteType, overBudgetCategories = [], completedLessonIds } = options;
  const overBudgetSet = new Set<Category>(overBudgetCategories);
  const completedIds = new Set<string>(completedLessonIds ?? []);

  return lessons
    .map((lesson) =>
      scoreLesson(lesson, tasteType, overBudgetSet, completedIds),
    )
    .sort(compareRecommendations);
}

// Tìm bài học ưu tiên của khẩu vị theo đúng tiêu đề trong TASTE_PROFILES.
export function priorityLessonForTaste(
  lessons: readonly Lesson[],
  tasteType: SpendingType,
): Lesson | null {
  const priorityTitle = TASTE_PROFILES[tasteType].priorityLesson;
  return lessons.find((lesson) => lesson.title === priorityTitle) ?? null;
}

// Bỏ dấu tiếng Việt (kể cả đ -> d), bỏ dấu câu và gộp khoảng trắng. Cùng kỹ
// thuật với normalizeDescriptionKey nhưng giữ cục bộ để service thuần, không
// phụ thuộc các phần khác của ứng dụng.
function foldForSearch(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function lessonSearchText(lesson: Lesson): string {
  return foldForSearch(
    [
      lesson.title,
      lesson.summary,
      lesson.sourceTitle ?? "",
      lesson.topic ?? "",
      ...lesson.sections.flatMap((section) => [section.heading, section.body]),
    ].join(" "),
  );
}

// Danh sách bài học tĩnh: chỉ chuẩn hoá nội dung khi bắt đầu tìm kiếm,
// sau đó dùng lại cho từng lần gõ. Tạo lại hàm nếu thay nội dung bài học.
export function createLessonSearch(lessons: readonly Lesson[]) {
  let texts: string[] | undefined;

  return (query: string): Lesson[] => {
    if (query.trim() === "") return [...lessons];
    const normalized = foldForSearch(query);
    if (!normalized) return [];

    const tokens = normalized.split(" ");
    const index = (texts ??= lessons.map(lessonSearchText));
    return lessons.filter((_, i) =>
      tokens.every((token) => index[i].includes(token)),
    );
  };
}

// Tìm kiếm không dấu trên tiêu đề, tóm tắt và toàn bộ phần nội dung. Mọi từ
// trong truy vấn (sau khi bỏ dấu) phải xuất hiện trong bài học; giữ nguyên thứ
// tự đầu vào.
export function searchLessons(
  lessons: readonly Lesson[],
  query: string,
): Lesson[] {
  return createLessonSearch(lessons)(query);
}
