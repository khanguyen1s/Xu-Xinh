import { db, type Profile, type SpendingType } from "../utils/db.ts";

// Khẩu vị chi tiêu theo Plan.md §4 (khung 3 kiểu của SpendWise):
// Saver -> saving, Balanced Spender -> balanced, Impulsive Spender -> relaxed

export interface TasteProfileConfig {
  label: string;
  savingRatePercent: number;
  warningThresholdPercent: number;
  priorityLesson: string;
}

export const TASTE_PROFILES: Record<SpendingType, TasteProfileConfig> = {
  saving: {
    label: "Tiết kiệm",
    savingRatePercent: 30,
    warningThresholdPercent: 90,
    priorityLesson: "Đặt mục tiêu tích lũy",
  },
  balanced: {
    label: "Cân bằng",
    savingRatePercent: 20,
    warningThresholdPercent: 80,
    priorityLesson: "Quy tắc 50/30/20",
  },
  relaxed: {
    label: "Thoải mái",
    savingRatePercent: 10,
    warningThresholdPercent: 70,
    priorityLesson: "Kiểm soát chi tiêu bốc đồng",
  },
};

export interface TasteResult extends TasteProfileConfig {
  type: SpendingType;
  score: number | null; // tổng điểm 8–40, null khi bỏ qua khảo sát
  minScore: number;
  maxScore: number;
}

// ---------- Câu hỏi chấm điểm (Plan.md §4) ----------

export interface LikertOption {
  value: number;
  label: string;
}

// Thang chung: 1 = không bao giờ, 5 = luôn luôn
export const LIKERT_OPTIONS: LikertOption[] = [
  { value: 1, label: "Không bao giờ" },
  { value: 2, label: "Hiếm khi" },
  { value: 3, label: "Thỉnh thoảng" },
  { value: 4, label: "Thường xuyên" },
  { value: 5, label: "Luôn luôn" },
];

export interface SurveyQuestion {
  id: string;
  text: string;
  reversed?: boolean; // câu kỷ luật: tính điểm đảo (6 - điểm chọn)
}

export type TasteAnswers = Record<string, number>;

export const SURVEY_QUESTIONS: SurveyQuestion[] = [
  // Bốc đồng (tính điểm thuận)
  { id: "q1", text: "Tôi mua ngay món mình thích." },
  {
    id: "q2",
    text: "Để theo kịp bạn bè, tôi chi cả khi không đủ khả năng.",
  },
  { id: "q3", text: "Tôi lấy việc mua sắm làm phần thưởng cho bản thân." },
  { id: "q4", text: "Tôi chi nhiều hơn số tiền mình có trong tháng." },
  // Kỷ luật (đảo điểm)
  { id: "q5", text: "Tôi lập ngân sách trước mỗi tháng.", reversed: true },
  { id: "q6", text: "Tôi chi đúng theo mức đã đặt ra.", reversed: true },
  { id: "q7", text: "Tôi để dành một phần tiền hàng tháng.", reversed: true },
  { id: "q8", text: "Tôi theo dõi các khoản chi của mình.", reversed: true },
];

const MIN_SCORE =
  SURVEY_QUESTIONS.length *
  Math.min(...LIKERT_OPTIONS.map((option) => option.value));
const MAX_SCORE =
  SURVEY_QUESTIONS.length *
  Math.max(...LIKERT_OPTIONS.map((option) => option.value));

function buildResult(type: SpendingType, score: number | null): TasteResult {
  return {
    ...TASTE_PROFILES[type],
    type,
    score,
    minScore: MIN_SCORE,
    maxScore: MAX_SCORE,
  };
}

// Chấm khẩu vị từ câu trả lời thang 1–5. Ngưỡng theo Plan §4 cho bộ 8 câu:
// tổng 8–18 Tiết kiệm, 19–29 Cân bằng, 30–40 Thoải mái.
// Thiếu câu trả lời hoặc điểm ngoài thang 1–5 thì ném lỗi để form xử lý.
export function classifyTaste(answers: TasteAnswers): TasteResult {
  let score = 0;
  for (const question of SURVEY_QUESTIONS) {
    const answer = answers[question.id];
    if (answer === undefined) {
      throw new Error(`Chưa trả lời câu hỏi ${question.id}`);
    }
    if (!Number.isInteger(answer) || answer < 1 || answer > 5) {
      throw new Error(`Đáp án không hợp lệ cho câu hỏi ${question.id}`);
    }
    score += question.reversed ? 6 - answer : answer;
  }

  const type: SpendingType =
    score <= 18 ? "saving" : score <= 29 ? "balanced" : "relaxed";
  return buildResult(type, score);
}

// Người bỏ qua khảo sát dùng mức Cân bằng (Plan.md §4)
export const DEFAULT_TASTE_TYPE: SpendingType = "balanced";

// Lưu kết quả khảo sát vào bảng profile (id luôn là "me") và trả kết quả
export async function saveTasteSurvey(
  answers: TasteAnswers,
): Promise<TasteResult> {
  const result = classifyTaste(answers);
  await db.profile.put({
    id: "me",
    answers: { ...answers },
    type: result.type,
    updatedAt: new Date().toISOString(),
  });
  return result;
}

// Bỏ qua khảo sát: lưu khẩu vị mặc định Cân bằng với answers rỗng
export async function skipTasteSurvey(): Promise<TasteResult> {
  const result = buildResult(DEFAULT_TASTE_TYPE, null);
  await db.profile.put({
    id: "me",
    answers: {},
    type: result.type,
    updatedAt: new Date().toISOString(),
  });
  return result;
}

export async function getSavedProfile(): Promise<Profile | null> {
  return (await db.profile.get("me")) ?? null;
}

// Dựng kết quả hiển thị từ profile đã lưu (type lấy từ DB, điểm chấm lại
// từ answers; profile bỏ qua khảo sát thì score = null)
export function tasteResultFromProfile(profile: Profile): TasteResult {
  try {
    return buildResult(
      profile.type,
      classifyTaste(profile.answers as TasteAnswers).score,
    );
  } catch {
    return buildResult(profile.type, null);
  }
}
