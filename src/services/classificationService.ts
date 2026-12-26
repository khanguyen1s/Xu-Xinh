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
import { getAiSuggestionsEnabled } from "./aiPreference.ts";
import { getKey } from "./apiKey.ts";

// Điều phối phân loại khoản chi (Plan.md §5):
// 1. Người dùng đã sửa mô tả này -> dùng luôn nhóm đã sửa (source "user").
// 2. Có API key và tùy chọn gợi ý AI đang bật (mặc định bật) -> gọi Gemini
//    đúng một lần, chờ tối đa timeoutMs. Tắt tùy chọn thì bỏ qua Gemini, đi
//    thẳng quy tắc từ khóa.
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

export const DEFAULT_TIMEOUT_MS = 4000;
export const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// Lấy text từ candidates[0].content.parts[].text (ghép mọi part text).
function extractGeminiText(payload: unknown): string | null {
  if (!isRecord(payload) || !Array.isArray(payload.candidates)) return null;
  const first: unknown = payload.candidates[0];
  if (!isRecord(first) || !isRecord(first.content)) return null;
  const parts: unknown = first.content.parts;
  if (!Array.isArray(parts)) return null;

  const texts: string[] = [];
  for (const part of parts) {
    if (isRecord(part) && typeof part.text === "string") {
      texts.push(part.text);
    }
  }
  return texts.length > 0 ? texts.join("") : null;
}

interface AiClassificationOutcome {
  category: Category;
  isFixed: boolean;
}

// Gọi Gemini đúng một lần. Mọi thất bại đều trả về null để lớp gọi fallback;
// không bao giờ ném lỗi và không bao giờ đưa API key vào URL/log.
async function requestAiClassification(
  description: string,
  apiKey: string,
  fetchFn: typeof fetch,
  timeoutMs: number,
): Promise<AiClassificationOutcome | null> {
  const controller = new AbortController();
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const request = (async (): Promise<AiClassificationOutcome | null> => {
    const response = await fetchFn(GEMINI_ENDPOINT, {
      method: "POST",
      redirect: "error",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: buildClassificationPrompt(description) }],
          },
        ],
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
        },
      }),
      signal: controller.signal,
    });
    if (!response.ok) return null;

    const payload: unknown = await response.json();
    const text = extractGeminiText(payload);
    if (text === null) return null;

    const parsed: unknown = JSON.parse(text);
    const result = aiClassificationSchema.parse(parsed);
    return { category: result.category, isFixed: result.isFixed };
  })();

  // Đua với đồng hồ để chắc chắn không treo quá timeoutMs kể cả khi fetchFn
  // không phản hồi tín hiệu abort.
  const timeout = new Promise<null>((resolve) => {
    timeoutId = setTimeout(() => {
      controller.abort();
      resolve(null);
    }, timeoutMs);
  });

  try {
    return await Promise.race([request, timeout]);
  } catch {
    // Lỗi mạng, abort, JSON hỏng, schema sai... đều coi như AI thất bại.
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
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

  // 3. Có API key và tùy chọn AI đang bật -> thử Gemini một lần.
  const apiKey = deps.apiKey?.trim();
  if (apiKey && getAiSuggestionsEnabled()) {
    const ai = await requestAiClassification(
      parsedDescription,
      apiKey,
      deps.fetchFn ?? fetch,
      deps.timeoutMs ?? DEFAULT_TIMEOUT_MS,
    );
    if (ai !== null) {
      return { category: ai.category, source: "ai", isFixed: ai.isFixed };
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
