import { z } from "zod";
import {
  CATEGORIES,
  type Budget,
  type Category,
  type Profile,
} from "../utils/db.ts";
import { getBudgetStatus } from "./budgetService.ts";
import {
  isCountedInTotals,
  spendingFromTotals,
  sumByCategory,
  type ExpenseLike,
} from "./forecastService.ts";
import { requestGeminiJson, type GeminiOptions } from "./geminiClient.ts";
import type { Lesson, LessonRecommendation } from "./lessonService.ts";
import {
  LIKERT_OPTIONS,
  SURVEY_QUESTIONS,
  TASTE_PROFILES,
} from "./tasteService.ts";

// Chỉ nhận các lựa chọn có sẵn trong biểu mẫu, kể cả khi nhập hồ sơ từ bản sao lưu.
function surveyResponses(answers: Profile["answers"]) {
  const responses = SURVEY_QUESTIONS.flatMap(({ id, text }) => {
    const option = LIKERT_OPTIONS.find(({ value }) => value === answers[id]);
    return option ? [{ id, text, answer: option.label }] : [];
  });
  return responses.length === SURVEY_QUESTIONS.length ? responses : [];
}

function percent(part: number, total?: number) {
  return total && total > 0 ? Math.round((part / total) * 100) : null;
}

// Chung cách tính hạn mức với trang Ngân sách. Không đưa số tiền, ngày hay mô tả vào prompt.
export function lessonContext(
  profile: Profile,
  month: string,
  budget: Budget | null,
  expenses: readonly ExpenseLike[],
) {
  const totals = sumByCategory(expenses, month, "budget");
  const spending = spendingFromTotals(totals);
  const savings = totals["Tiết kiệm & Đầu tư"];
  const counts = new Map<Category, number>();
  let fixed = 0;
  for (const expense of expenses) {
    if (!expense.date.startsWith(month) || !isCountedInTotals(expense.category))
      continue;
    counts.set(expense.category, (counts.get(expense.category) ?? 0) + 1);
    if (expense.isFixed) fixed += expense.amount;
  }
  const overBudgetCategories: Category[] = [];
  const categories = CATEGORIES.flatMap((category) => {
    const limit = budget?.categoryLimits[category];
    const spent = totals[category];
    const { status } = getBudgetStatus(spent, limit, profile.type, "alerts");
    if (status === "warning" || status === "exceeded")
      overBudgetCategories.push(category);
    if (!isCountedInTotals(category) || (!spent && !limit)) return [];
    return [
      {
        category,
        count: counts.get(category) ?? 0,
        spendingSharePct: percent(spent, spending),
        limitUsedPct: percent(spent, limit),
        status,
      },
    ];
  });
  return {
    overBudgetCategories,
    survey: surveyResponses(profile.answers),
    taste: TASTE_PROFILES[profile.type].label,
    monthly: {
      categories,
      fixedSharePct: percent(fixed, spending),
      budgetUsedPct: percent(spending + savings, budget?.total),
      savingsPctOfBudget: percent(savings, budget?.total),
    },
  };
}

const MAX_PICKS = 3;
type Context = ReturnType<typeof lessonContext>;

export function lessonRequest(
  { survey, taste, monthly }: Context,
  lessons: readonly Lesson[],
  completed: ReadonlySet<string>,
) {
  const unread = lessons.filter((lesson) => !completed.has(lesson.id));
  const catalog = (unread.length ? unread : lessons).map(
    ({ id, title, summary }) => ({ id, title, summary }),
  );
  const prompt = [
    "Chọn tối đa 3 bài học phù hợp nhất cho sinh viên từ catalog, xếp theo thứ tự nên đọc. Chỉ chọn id có sẵn, không lặp bài.",
    "Ưu tiên câu trả lời cụ thể trong khảo sát ban đầu (survey). Đây là tần suất thực tế, không đảo chiều câu trả lời. Tôn trọng khẩu vị hiện tại (taste) kể cả khi đã thay đổi.",
    survey.length
      ? "Mỗi bài cần questionId và lý do liên hệ chính xác câu trả lời đó với điều người học sẽ làm được sau bài học. Diễn đạt tự nhiên, không chép nguyên câu hỏi hoặc ghi mã câu hỏi vào lý do."
      : "Người dùng chưa hoàn thành khảo sát. Dựa vào khẩu vị và dữ liệu tháng nếu có, không suy đoán câu trả lời.",
    "Dùng monthly làm ngữ cảnh phụ. count là số lần chi, spendingSharePct là tỷ trọng chi, limitUsedPct là phần trăm hạn mức đã dùng. warning là sắp vượt, exceeded là đã vượt.",
    "budgetUsedPct tính cả tiền tiết kiệm, savingsPctOfBudget là tỷ lệ tiết kiệm trên ngân sách, fixedSharePct là tỷ lệ chi cố định. null là chưa có dữ liệu. Không suy đoán số tiền, không so với tháng khác.",
    "Viết reason bằng tiếng Việt, xưng bạn, 1–2 câu cụ thể dưới 200 ký tự cho mỗi bài. Không đưa đường dẫn, định dạng, lời mời đầu tư hay thêm dữ kiện.",
    JSON.stringify({ survey, taste, monthly, catalog }),
  ].join("\n");
  return { prompt, survey, ids: catalog.map((lesson) => lesson.id) };
}

type LessonRequest = ReturnType<typeof lessonRequest>;
const answerSchema = z.object({
  recommendations: z
    .array(
      z.object({
        id: z.string(),
        reason: z
          .string()
          .trim()
          .min(12)
          .max(240)
          .refine((text) => !/https?:|www\.|[<>]|[\r\n]/i.test(text)),
        questionId: z.string().optional(),
      }),
    )
    .min(1)
    .max(MAX_PICKS),
});

export interface LessonPick {
  id: string;
  reason: string;
  evidence?: string;
}

export async function getLessonPicks(
  { prompt, survey, ids }: LessonRequest,
  options: Omit<GeminiOptions, "apiKey" | "responseJsonSchema"> & {
    apiKey: string | null;
  },
): Promise<LessonPick[] | null> {
  const key = options.apiKey?.trim();
  if (!key || !ids.length) return null;
  const questionIds = survey.map(({ id }) => id);
  const result = await requestGeminiJson(prompt, {
    timeoutMs: 10000,
    ...options,
    apiKey: key,
    responseJsonSchema: {
      type: "object",
      required: ["recommendations"],
      properties: {
        recommendations: {
          type: "array",
          minItems: 1,
          maxItems: Math.min(ids.length, MAX_PICKS),
          items: {
            type: "object",
            required: survey.length
              ? ["id", "reason", "questionId"]
              : ["id", "reason"],
            properties: {
              id: { type: "string", enum: ids },
              reason: { type: "string" },
              ...(survey.length
                ? { questionId: { type: "string", enum: questionIds } }
                : {}),
            },
          },
        },
      },
    },
  });
  const parsed = answerSchema.safeParse(result);
  if (!parsed.success) return null;
  const picks: LessonPick[] = [];
  const remaining = new Set(ids);
  for (const { id, reason, questionId } of parsed.data.recommendations) {
    if (!remaining.delete(id)) return null;
    const question = survey.find((q) => q.id === questionId);
    if (survey.length ? !question : questionId !== undefined) return null;
    picks.push({
      id,
      reason,
      evidence: question
        ? "“" + question.text + "” — " + question.answer
        : undefined,
    });
  }
  return picks;
}

// Dùng nguyên kết quả cục bộ khi thiếu khóa hoặc Gemini không trả về gợi ý hợp lệ.
export function applyLessonPicks(
  local: LessonRecommendation[],
  picks: readonly LessonPick[] | null,
): LessonRecommendation[] {
  if (!picks?.length) return local;
  const rest = new Map(local.map((item) => [item.lesson.id, item]));
  const first: LessonRecommendation[] = [];
  for (const { id, reason, evidence } of picks) {
    const item = rest.get(id);
    if (!item) return local;
    first.push({ ...item, ai: { reason, evidence } });
    rest.delete(id);
  }
  return [...first, ...rest.values()];
}
