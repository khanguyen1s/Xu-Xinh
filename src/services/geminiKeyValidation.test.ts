import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_VALIDATION_TIMEOUT_MS,
  GEMINI_MODELS_ENDPOINT,
  validateGeminiKey,
} from "./geminiKeyValidation.ts";

const API_KEY = "test-api-key-123";

function fetchReturning(makeResponse: () => Response) {
  return vi.fn<typeof fetch>(async () => makeResponse());
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("validateGeminiKey", () => {
  it("HTTP 200 -> valid; gửi GET đúng endpoint, header x-goog-api-key và đủ tuỳ chọn cứng hoá", async () => {
    const fetchFn = fetchReturning(
      () => new Response(JSON.stringify({ models: [] }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchFn);

    const result = await validateGeminiKey(`  ${API_KEY}  `);

    expect(result).toEqual({ status: "valid" });
    expect(fetchFn).toHaveBeenCalledTimes(1);

    const call = fetchFn.mock.calls[0];
    expect(call).toBeDefined();
    const [input, init] = call!;
    const url = String(input);
    expect(url).toBe(GEMINI_MODELS_ENDPOINT);
    expect(url).not.toContain(API_KEY);
    expect(url).not.toContain("key=");

    const headers = new Headers(init?.headers);
    expect(headers.get("x-goog-api-key")).toBe(API_KEY);
    expect(init?.method).toBe("GET");
    expect(init).toMatchObject({
      redirect: "error",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
    });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(init?.body).toBeUndefined();
  });

  it.each([400, 401, 403, 429])(
    "HTTP %i -> invalid",
    async (status) => {
      const fetchFn = fetchReturning(
        () => new Response("key error", { status }),
      );
      vi.stubGlobal("fetch", fetchFn);

      const result = await validateGeminiKey(API_KEY);

      expect(result).toEqual({ status: "invalid" });
      expect(fetchFn).toHaveBeenCalledTimes(1);
    },
  );

  it.each([500, 503])(
    "HTTP %i -> unknown kèm thông điệp, không kết luận khoá sai",
    async (status) => {
      const fetchFn = fetchReturning(
        () => new Response("server error", { status }),
      );
      vi.stubGlobal("fetch", fetchFn);

      const result = await validateGeminiKey(API_KEY);

      expect(result.status).toBe("unknown");
      if (result.status === "unknown") {
        expect(result.message).toContain(`HTTP ${status}`);
      }
      expect(fetchFn).toHaveBeenCalledTimes(1);
    },
  );

  it("lỗi mạng (fetch reject) -> unknown, không ném lỗi", async () => {
    const fetchFn = vi.fn<typeof fetch>(async () => {
      throw new TypeError("Failed to fetch");
    });
    vi.stubGlobal("fetch", fetchFn);

    const result = await validateGeminiKey(API_KEY);

    expect(result.status).toBe("unknown");
    if (result.status === "unknown") {
      expect(result.message.length).toBeGreaterThan(0);
    }
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it("quá timeout -> abort tín hiệu và trả unknown, không treo", async () => {
    const fetchFn = vi.fn<typeof fetch>((_input, init) => {
      return new Promise<Response>((_resolve, reject) => {
        const rejectAborted = () =>
          reject(new DOMException("Aborted", "AbortError"));
        if (init?.signal?.aborted) {
          rejectAborted();
          return;
        }
        init?.signal?.addEventListener("abort", rejectAborted, { once: true });
      });
    });
    vi.stubGlobal("fetch", fetchFn);

    const startedAt = Date.now();
    const result = await validateGeminiKey(API_KEY, { timeoutMs: 30 });
    const elapsedMs = Date.now() - startedAt;

    expect(result.status).toBe("unknown");
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    expect(elapsedMs).toBeLessThan(1000);
  });

  it("fetch phớt lờ tín hiệu abort -> vẫn cắt ở timeout và trả unknown", async () => {
    const fetchFn = vi.fn<typeof fetch>(
      () => new Promise<Response>(() => {}),
    );
    vi.stubGlobal("fetch", fetchFn);

    const startedAt = Date.now();
    const result = await validateGeminiKey(API_KEY, { timeoutMs: 20 });
    const elapsedMs = Date.now() - startedAt;

    expect(result.status).toBe("unknown");
    expect(elapsedMs).toBeLessThan(1000);
  });

  it("khoá rỗng/chỉ khoảng trắng -> unknown, không gọi fetch", async () => {
    const fetchFn = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchFn);

    const result = await validateGeminiKey("   ");

    expect(result.status).toBe("unknown");
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("timeout mặc định nằm trong khoảng 8-10 giây", () => {
    expect(DEFAULT_VALIDATION_TIMEOUT_MS).toBeGreaterThanOrEqual(8000);
    expect(DEFAULT_VALIDATION_TIMEOUT_MS).toBeLessThanOrEqual(10000);
  });
});
