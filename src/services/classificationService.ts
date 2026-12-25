import { classifyByKeywords } from "../data/keywordDictionary.ts";
import { aiClassificationSchema } from "../schema/aiClassification.ts";
import { categorySchema, descriptionSchema } from "../schema/common.ts";
import {
  CATEGORIES,
  db,
  type Category,
  type ExpenseSource,
} from "../utils/db.ts";
import { normalizeDescriptionKey } from "../utils/normalizeDescription.ts";
import { getKey } from "./apiKey.ts";
import { requestGeminiJson } from "./geminiClient.ts";

// Điều phối phân loại khoản chi (Plan.md §5):
// 1. Người dùng đã sửa mô tả này -> dùng luôn nhóm đã sửa (source "user").
// 2. Có API key -> gọi Gemini đúng một lần, chờ tối đa timeoutMs.
// 3. Gemini lỗi (mạng, timeout, non-2xx, JSON hỏng, nhóm lạ...) -> im lặng
//    chuyển sang quy tắc từ khóa (source "rule"), không ném lỗi ra ngoài.
// Groq chưa nằm trong phạm vi vòng này.

export type ClassificationSource = ExpenseSource;

export interface ClassificationResult {
  category: Category;
  source: ExpenseSource;
  isFixed: boolean;
  matchedKeyword?: string | null;
}

export { DEFAULT_TIMEOUT_MS, GEMINI_ENDPOINT } from "./geminiClient.ts";

// Chỉ gửi mô tả khoản chi, cắt tối đa 200 ký tự; không gửi số tiền, ngày hay
// bất kỳ trường thông tin cá nhân nào khác (Plan.md §6).
export const MAX_PROMPT_DESCRIPTION_CHARS = 200;

function buildClassificationPrompt(description: string): string {
  const trimmed = description
    .trim()
    .slice(0, MAX_PROMPT_DESCRIPTION_CHARS)
    // Tránh mô tả phá vỡ khối prompt bọc trong ngoặc kép
    .replace(/["\r\n]+/g, "'");
  return [
    "Bạn là bộ phân loại khoản chi tiêu cho sinh viên Việt Nam.",
    `Mô tả khoản chi: "${trimmed}"`,
    "Chỉ dựa vào mô tả trên; không suy đoán hay thêm thông tin cá nhân.",
    "Chọn đúng một nhóm cấp 2 trong danh sách sau:",
    ...CATEGORIES.map((category) => `- ${category}`),
    "category BẮT BUỘC phải là một trong các nhóm trên (chép nguyên văn, kể cả dấu); không tự tạo nhóm mới.",
    "isFixed = true CHỈ khi đây là khoản chi cố định lặp lại hằng tháng (tiền nhà, tiền thuê, gói đăng ký, thuê bao...); mọi khoản khác để isFixed = false.",
    "Nếu mô tả có nhắc tới số tiền hay thời gian, chỉ dùng để hiểu ngữ cảnh phân loại; không đưa các giá trị đó vào kết quả.",
    'Chỉ trả về đúng JSON theo dạng {"category": "...", "isFixed": false}, không giải thích, không markdown.',
  ].join("\n");
}

// Hàm thuần (không đụng Dexie/IndexedDB): dễ kiểm thử và tách khỏi tầng lưu trữ.
export async function classifyDescription(
  description: string,
  deps: {
    correctionCategory?: Category | null;
    apiKey?: string | null;
    fetchFn?: typeof fetch;
    timeoutMs?: number;
  } = {},
): Promise<ClassificationResult> {
  // 1. Validate mô tả trước mọi bước (ném lỗi tiếng Việt của descriptionSchema).
  const parsedDescription = descriptionSchema.parse(description.trim());

  // 2. Người dùng đã sửa cho mô tả này -> ưu tiên tuyệt đối, không gọi AI/từ khóa.
  if (deps.correctionCategory != null) {
    const correction = categorySchema.safeParse(deps.correctionCategory);
    if (correction.success) {
      return { category: correction.data, source: "user", isFixed: false };
    }
  }

  // 3. Có API key -> thử Gemini một lần.
  const apiKey = deps.apiKey?.trim();
  if (apiKey) {
    const payload = await requestGeminiJson(
      buildClassificationPrompt(parsedDescription),
      {
        apiKey,
        fetchFn: deps.fetchFn,
        timeoutMs: deps.timeoutMs,
      },
    );
    const ai = aiClassificationSchema.safeParse(payload);
    if (ai.success) {
      return { ...ai.data, source: "ai" };
    }
  }

  // 4. Dự phòng cuối: quy tắc từ khóa (đã tự xếp "Khác" khi không khớp).
  const rule = classifyByKeywords(parsedDescription);
  return {
    category: rule.category,
    source: "rule",
    isFixed: false,
    matchedKeyword: rule.matchedKeyword,
  };
}

// Tầng DB: tra correction theo khóa đã chuẩn hóa rồi giao cho hàm thuần ở trên.
export async function classifyExpense(
  description: string,
  deps: {
    apiKey?: string | null;
    fetchFn?: typeof fetch;
    timeoutMs?: number;
  } = {},
): Promise<ClassificationResult> {
  const apiKey = deps.apiKey !== undefined ? deps.apiKey : getKey();
  const correction = await db.corrections.get(
    normalizeDescriptionKey(description),
  );
  const correctionCategory = correction?.category ?? null;

  return classifyDescription(description, {
    correctionCategory,
    apiKey,
    fetchFn: deps.fetchFn,
    timeoutMs: deps.timeoutMs,
  });
}

// Lưu nhóm người dùng đã sửa cho mô tả (validate trước khi ghi DB).
export async function recordCorrection(
  description: string,
  category: Category,
): Promise<void> {
  const parsedDescription = descriptionSchema.parse(description);
  const parsedCategory = categorySchema.parse(category);
  const key = normalizeDescriptionKey(parsedDescription);
  if (!key) throw new Error("Chưa nhập mô tả khoản chi");
  await db.corrections.put({
    key,
    category: parsedCategory,
  });
}
