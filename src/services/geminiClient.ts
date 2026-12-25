export const DEFAULT_TIMEOUT_MS = 4000;
export const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// Lấy text từ candidates[0].content.parts[].text (ghép mọi part text).
function extractGeminiText(payload: unknown): string | null {
  if (!isRecord(payload) || !Array.isArray(payload.candidates)) return null;
  const first: unknown = payload.candidates[0];
  if (!isRecord(first) || !isRecord(first.content)) return null;
  if (first.finishReason && first.finishReason !== "STOP") return null;
  const parts: unknown = first.content.parts;
  if (!Array.isArray(parts)) return null;

  const texts: string[] = [];
  for (const part of parts) {
    if (
      isRecord(part) &&
      part.thought !== true &&
      typeof part.text === "string"
    ) {
      texts.push(part.text);
    }
  }
  return texts.length > 0 ? texts.join("") : null;
}

export interface GeminiOptions {
  apiKey: string;
  fetchFn?: typeof fetch;
  timeoutMs?: number;
  signal?: AbortSignal;
  responseJsonSchema?: Record<string, unknown>;
}

// Chỉ dùng khóa trong header. Từng tính năng kiểm tra cấu trúc JSON riêng.
export async function requestGeminiJson(
  prompt: string,
  {
    apiKey,
    fetchFn = fetch,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    signal,
    responseJsonSchema,
  }: GeminiOptions,
): Promise<unknown> {
  if (!apiKey.trim() || signal?.aborted) return null;

  const controller = new AbortController();
  const abort = () => controller.abort();
  const cancelled = new Promise<null>((resolve) => {
    controller.signal.addEventListener("abort", () => resolve(null), {
      once: true,
    });
  });
  signal?.addEventListener("abort", abort, { once: true });
  const timeoutId = setTimeout(abort, timeoutMs);

  async function request(): Promise<unknown> {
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
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
          responseJsonSchema,
        },
      }),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const text = extractGeminiText(await response.json());
    return text ? JSON.parse(text) : null;
  }

  try {
    // Cắt cả yêu cầu không phản hồi tín hiệu abort.
    return await Promise.race([request(), cancelled]);
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", abort);
  }
}
