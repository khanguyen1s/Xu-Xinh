// Kiểm tra khoá Gemini API bằng cách gọi endpoint liệt kê models (GET).
// Phân loại rõ ràng để màn Chào mừng không kết luận sai khi mất mạng:
// - HTTP 200 -> hợp lệ.
// - HTTP 4xx (400/401/403/429...) -> khoá sai hoặc đã hết hạn mức.
// - Lỗi mạng, timeout, 5xx hay mã khác -> chưa kiểm tra được (unknown).
// Cùng các tuỳ chọn cứng hoá như classificationService: không gửi referrer,
// không lưu cache, không gửi cookie, không theo redirect và không đưa khoá
// vào URL/log (chỉ gửi qua header x-goog-api-key).

export const GEMINI_MODELS_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models";

// 9 giây: đủ cho mạng chậm nhưng không treo màn hình chào mừng quá lâu.
export const DEFAULT_VALIDATION_TIMEOUT_MS = 9000;

export type GeminiKeyValidationResult =
  | { status: "valid" }
  | { status: "invalid" }
  | { status: "unknown"; message: string };

const UNKNOWN_EMPTY_MESSAGE = "Chưa nhập khoá để kiểm tra.";
const UNKNOWN_NETWORK_MESSAGE = "Không kết nối được tới máy chủ Gemini.";
const UNKNOWN_TIMEOUT_MESSAGE = "Hết thời gian kiểm tra khoá.";

function unknownServerMessage(status: number): string {
  return `Máy chủ Gemini chưa sẵn sàng (HTTP ${status}).`;
}

// Hàm thuần (không đụng storage/Dexie): dễ kiểm thử và dùng lại được.
export async function validateGeminiKey(
  apiKey: string,
  deps: {
    fetchFn?: typeof fetch;
    timeoutMs?: number;
  } = {},
): Promise<GeminiKeyValidationResult> {
  const key = apiKey.trim();
  if (!key) {
    return { status: "unknown", message: UNKNOWN_EMPTY_MESSAGE };
  }

  const fetchFn = deps.fetchFn ?? fetch;
  const timeoutMs = deps.timeoutMs ?? DEFAULT_VALIDATION_TIMEOUT_MS;
  const controller = new AbortController();
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let timedOut = false;

  const request = (async (): Promise<GeminiKeyValidationResult> => {
    try {
      const response = await fetchFn(GEMINI_MODELS_ENDPOINT, {
        method: "GET",
        redirect: "error",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
        headers: { "x-goog-api-key": key },
        signal: controller.signal,
      });
      if (response.status === 200) {
        return { status: "valid" };
      }
      if (response.status >= 400 && response.status < 500) {
        return { status: "invalid" };
      }
      return {
        status: "unknown",
        message: unknownServerMessage(response.status),
      };
    } catch {
      return {
        status: "unknown",
        message: timedOut ? UNKNOWN_TIMEOUT_MESSAGE : UNKNOWN_NETWORK_MESSAGE,
      };
    }
  })();

  // Đua với đồng hồ để chắc chắn không treo quá timeoutMs kể cả khi fetchFn
  // không phản hồi tín hiệu abort.
  const timeout = new Promise<GeminiKeyValidationResult>((resolve) => {
    timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
      resolve({ status: "unknown", message: UNKNOWN_TIMEOUT_MESSAGE });
    }, timeoutMs);
  });

  try {
    return await Promise.race([request, timeout]);
  } finally {
    clearTimeout(timeoutId);
  }
}
