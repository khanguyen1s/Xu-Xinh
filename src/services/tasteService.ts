import {
  LIKERT_OPTIONS,
  SURVEY_QUESTIONS,
  type TasteAnswers,
} from "../data/surveyQuestions.ts";
import { db, type Profile, type SpendingType } from "../utils/db.ts";

// Câu hỏi/thang đo nằm ở seam dữ liệu src/data/surveyQuestions.ts (D điền
// cuối); re-export để các nơi dùng cũ (vd TasteSurveyPage) không phải đổi.
export { LIKERT_OPTIONS, SURVEY_QUESTIONS };
export type {
  LikertOption,
  SurveyQuestion,
  TasteAnswers,
} from "../data/surveyQuestions.ts";

// Khẩu vị chi tiêu theo Plan.md §4 (khung 3 kiểu của SpendWise):
// Saver -> saving, Balanced Spender -> balanced, Impulsive Spender -> relaxed

export interface TasteProfileConfig {
  label: string;
  description: string;
  savingRatePercent: number;
  warningThresholdPercent: number;
  priorityLesson: string;
}

export const TASTE_PROFILES: Record<SpendingType, TasteProfileConfig> = {
  saving: {
    label: "Tiết kiệm",
    description: "Luôn dành một phần thu nhập để tích luỹ trước khi chi tiêu.",
    savingRatePercent: 30,
    warningThresholdPercent: 90,
    priorityLesson: "Đặt mục tiêu tích lũy",
  },
  balanced: {
    label: "Cân bằng",
    description:
      "Vừa giữ nhịp sống thoải mái vừa đảm bảo khoản tích luỹ đều đặn mỗi tháng.",
    savingRatePercent: 20,
    warningThresholdPercent: 80,
    priorityLesson: "Quy tắc 50/30/20",
  },
  relaxed: {
    label: "Thoải mái",
    description:
      "Ưu tiên trải nghiệm và sự thoải mái, cần nhắc nhở để tránh chi tiêu bốc đồng.",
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

// Câu hỏi chấm điểm xem seam dữ liệu ở đầu file (surveyQuestions.ts).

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

// Mức dự phòng cho các lời gọi cũ chưa truyền lựa chọn.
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

// Khi bỏ qua khảo sát, chỉ lưu lựa chọn, không tự tạo điểm.
export async function skipTasteSurvey(
  type: SpendingType = DEFAULT_TASTE_TYPE,
): Promise<TasteResult> {
  const result = buildResult(type, null);
  await db.profile.put({
    id: "me",
    answers: {},
    type,
    updatedAt: new Date().toISOString(),
  });
  return result;
}

// Cài đặt chỉ thay khẩu vị, giữ nguyên các câu trả lời khảo sát đã có.
export async function updateTastePreference(type: SpendingType): Promise<void> {
  const updated = await db.profile.update("me", {
    type,
    updatedAt: new Date().toISOString(),
  });
  if (!updated) throw new Error("Không tìm thấy hồ sơ chi tiêu.");
}

export async function getSavedProfile(): Promise<Profile | null> {
  return (await db.profile.get("me")) ?? null;
}

// Chỉ hiển thị điểm khi nó phản ánh đúng khẩu vị hiện tại.
export function tasteResultFromProfile(profile: Profile): TasteResult {
  try {
    const survey = classifyTaste(profile.answers as TasteAnswers);
    if (survey.type === profile.type) return survey;
    return buildResult(profile.type, null);
  } catch {
    return buildResult(profile.type, null);
  }
}
