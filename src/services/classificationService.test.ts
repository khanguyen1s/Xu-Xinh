import { afterEach, describe, expect, it, vi } from "vitest";
import { CATEGORIES, type Category } from "../utils/db.ts";
import { classifyDescription } from "./classificationService.ts";

const API_KEY = "test-api-key-123";
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

// Mô tả mẫu mà lớp từ khóa phải phân vào "Giải trí & Giao lưu" (Plan.md §5).
const TEA_DESCRIPTION = "trà sữa 35k";
const TEA_CATEGORY: Category = "Giải trí & Giao lưu";

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function geminiPayload(text: string) {
  return { candidates: [{ content: { parts: [{ text }] } }] };
}

function fetchReturning(response: () => Response) {
  return vi.fn<typeof fetch>(async () => response());
}

interface GeminiRequestBody {
  contents: Array<{ role: string; parts: Array<{ text: string }> }>;
  generationConfig: { temperature: number; responseMimeType: string };
}

describe("classifyDescription", () => {
  describe("bước 1: validate mô tả", () => {
    it.each(["", "   ", "\t\n"])(
      "mô tả rỗng (%j) -> ném lỗi descriptionSchema, không gọi fetch",
      async (description) => {
        const fetchFn = vi.fn<typeof fetch>();
        await expect(
          classifyDescription(description, { apiKey: API_KEY, fetchFn }),
        ).rejects.toThrow("Chưa nhập mô tả khoản chi");
        expect(fetchFn).not.toHaveBeenCalled();
      },
    );
  });

  describe("bước 2: correction của người dùng", () => {
    it("có correctionCategory hợp lệ -> source user, không gọi AI", async () => {
      const fetchFn = vi.fn<typeof fetch>();
      const result = await classifyDescription("Bún bò", {
        correctionCategory: "Ăn uống & Nhu yếu phẩm",
        apiKey: API_KEY,
        fetchFn,
      });

      expect(result).toEqual({
        category: "Ăn uống & Nhu yếu phẩm",
        source: "user",
        isFixed: false,
      });
      expect(fetchFn).not.toHaveBeenCalled();
    });

    it("correctionCategory không hợp lệ lúc chạy -> bỏ qua, rơi xuống rule", async () => {
      const fetchFn = vi.fn<typeof fetch>();
      const result = await classifyDescription(TEA_DESCRIPTION, {
        correctionCategory: "Du lịch" as Category,
        fetchFn,
      });

      expect(result.category).toBe(TEA_CATEGORY);
      expect(result.source).toBe("rule");
      expect(fetchFn).not.toHaveBeenCalled();
    });
  });

  describe("bước 3: Gemini", () => {
    it("thành công -> source ai; gửi key qua header, URL không chứa key; prompt đủ 11 nhóm", async () => {
      const fetchFn = fetchReturning(() =>
        jsonResponse(geminiPayload('{"category":"Di chuyển","isFixed":false}')),
      );

      const result = await classifyDescription("  vé xe bus  ", {
        apiKey: API_KEY,
        fetchFn,
      });

      expect(result).toEqual({
        category: "Di chuyển",
        source: "ai",
        isFixed: false,
      });
      expect(fetchFn).toHaveBeenCalledTimes(1);

      const call = fetchFn.mock.calls[0];
      expect(call).toBeDefined();
      const [input, init] = call!;
      const url = String(input);
      expect(url).toBe(GEMINI_URL);
      expect(url).not.toContain(API_KEY);
      expect(url).not.toContain("key=");

      const headers = new Headers(init?.headers);
      expect(headers.get("x-goog-api-key")).toBe(API_KEY);
      expect(headers.get("content-type")).toBe("application/json");
      expect(init?.method).toBe("POST");
      expect(init).toMatchObject({
        redirect: "error",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
      });
      expect(init?.signal).toBeInstanceOf(AbortSignal);

      const rawBody = String(init?.body);
      expect(rawBody).not.toContain(API_KEY);
      const body = JSON.parse(rawBody) as GeminiRequestBody;
      // Chỉ gửi mô tả: không có trường số tiền/ngày/thông tin người dùng.
      expect(Object.keys(body).sort()).toEqual([
        "contents",
        "generationConfig",
      ]);
      expect(body.contents).toHaveLength(1);
      expect(body.contents[0]!.role).toBe("user");
      expect(body.contents[0]!.parts).toHaveLength(1);

      const prompt = body.contents[0]!.parts[0]!.text;
      expect(prompt).toContain('Mô tả khoản chi: "vé xe bus"');
      for (const category of CATEGORIES) {
        expect(prompt).toContain(category);
      }
      expect(prompt).toContain('{"category": "...", "isFixed": false}');
      expect(prompt).toContain("isFixed = true");
      expect(body.generationConfig).toEqual({
        temperature: 0,
        responseMimeType: "application/json",
      });
    });

    it("AI trả isFixed true -> giữ nguyên cờ cố định", async () => {
      const fetchFn = fetchReturning(() =>
        jsonResponse(
          geminiPayload('{"category":"Nhà ở & Tiện ích","isFixed":true}'),
        ),
      );

      const result = await classifyDescription("tiền trọ tháng 6", {
        apiKey: API_KEY,
        fetchFn,
      });

      expect(result).toEqual({
        category: "Nhà ở & Tiện ích",
        source: "ai",
        isFixed: true,
      });
    });

    it("AI thiếu isFixed -> mặc định false, source ai", async () => {
      const fetchFn = fetchReturning(() =>
        jsonResponse(geminiPayload('{"category":"Học tập"}')),
      );

      const result = await classifyDescription("mua giáo trình", {
        apiKey: API_KEY,
        fetchFn,
      });

      expect(result).toEqual({
        category: "Học tập",
        source: "ai",
        isFixed: false,
      });
    });

    const FALLBACK_CASES: ReadonlyArray<{
      name: string;
      makeFetchFn: () => typeof fetch;
    }> = [
      {
        name: "HTTP 429",
        makeFetchFn: () =>
          fetchReturning(() => new Response("rate limited", { status: 429 })),
      },
      {
        name: "HTTP 500",
        makeFetchFn: () =>
          fetchReturning(() => new Response("server error", { status: 500 })),
      },
      {
        name: "text trả về không phải JSON",
        makeFetchFn: () =>
          fetchReturning(() =>
            jsonResponse(geminiPayload("xin lỗi, tôi không chắc")),
          ),
      },
      {
        name: 'JSON có nhóm lạ "Du lịch"',
        makeFetchFn: () =>
          fetchReturning(() =>
            jsonResponse(
              geminiPayload('{"category":"Du lịch","isFixed":false}'),
            ),
          ),
      },
      {
        name: "JSON thiếu candidates",
        makeFetchFn: () =>
          fetchReturning(() => jsonResponse({ candidates: [] })),
      },
      {
        name: "JSON thiếu category",
        makeFetchFn: () =>
          fetchReturning(() => jsonResponse(geminiPayload('{"isFixed":true}'))),
      },
      {
        name: "lỗi mạng (fetch reject)",
        makeFetchFn: () =>
          vi.fn<typeof fetch>(async () => {
            throw new TypeError("Failed to fetch");
          }),
      },
    ];

    it.each(FALLBACK_CASES)(
      "AI thất bại ($name) -> im lặng fallback sang rule",
      async ({ makeFetchFn }) => {
        const fetchFn = makeFetchFn();
        const result = await classifyDescription(TEA_DESCRIPTION, {
          apiKey: API_KEY,
          fetchFn,
        });

        expect(fetchFn).toHaveBeenCalledTimes(1);
        expect(result.category).toBe(TEA_CATEGORY);
        expect(result.source).toBe("rule");
        expect(result.isFixed).toBe(false);
        expect(result).toHaveProperty("matchedKeyword");
      },
    );

    it("AI quá timeout -> abort tín hiệu, không treo, fallback sang rule", async () => {
      const fetchFn = vi.fn<typeof fetch>((_input, init) => {
        return new Promise<Response>((_resolve, reject) => {
          const rejectAborted = () =>
            reject(new DOMException("Aborted", "AbortError"));
          if (init?.signal?.aborted) {
            rejectAborted();
            return;
          }
          init?.signal?.addEventListener("abort", rejectAborted, {
            once: true,
          });
        });
      });

      const startedAt = Date.now();
      const result = await classifyDescription(TEA_DESCRIPTION, {
        apiKey: API_KEY,
        fetchFn,
        timeoutMs: 30,
      });
      const elapsedMs = Date.now() - startedAt;

      expect(result.category).toBe(TEA_CATEGORY);
      expect(result.source).toBe("rule");
      expect(fetchFn).toHaveBeenCalledTimes(1);
      expect(fetchFn.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
      expect(elapsedMs).toBeLessThan(1000);
    });

    it("fetchFn phớt lờ tín hiệu abort -> vẫn cắt ở timeout và fallback", async () => {
      const fetchFn = vi.fn<typeof fetch>(
        () => new Promise<Response>(() => {}),
      );

      const startedAt = Date.now();
      const result = await classifyDescription(TEA_DESCRIPTION, {
        apiKey: API_KEY,
        fetchFn,
        timeoutMs: 20,
      });
      const elapsedMs = Date.now() - startedAt;

      expect(result.category).toBe(TEA_CATEGORY);
      expect(result.source).toBe("rule");
      expect(elapsedMs).toBeLessThan(1000);
    });
  });

  describe("bước 4: không có API key / quy tắc từ khóa", () => {
    it.each([
      { label: "không truyền apiKey", apiKey: undefined },
      { label: "apiKey null", apiKey: null },
      { label: "apiKey chỉ có khoảng trắng", apiKey: "   " },
    ])("$label -> không gọi fetch, dùng rule", async ({ apiKey }) => {
      const fetchFn = vi.fn<typeof fetch>();
      const result = await classifyDescription(TEA_DESCRIPTION, {
        apiKey,
        fetchFn,
      });

      expect(fetchFn).not.toHaveBeenCalled();
      expect(result.category).toBe(TEA_CATEGORY);
      expect(result.source).toBe("rule");
      expect(result.isFixed).toBe(false);
      expect(result).toHaveProperty("matchedKeyword");
    });

    it("mô tả không khớp từ khóa nào -> Khác, matchedKeyword null", async () => {
      const fetchFn = vi.fn<typeof fetch>();
      const result = await classifyDescription("zzz qqq xyz", { fetchFn });

      expect(result).toEqual({
        category: "Khác",
        source: "rule",
        isFixed: false,
        matchedKeyword: null,
      });
      expect(fetchFn).not.toHaveBeenCalled();
    });
  });

  describe("tùy chọn AI gợi ý nhóm (aiPreference)", () => {
    function stubLocalStorage(initial: Record<string, string> = {}) {
      const data = new Map<string, string>(Object.entries(initial));
      const storage: Storage = {
        get length() {
          return data.size;
        },
        key: (index) => [...data.keys()][index] ?? null,
        getItem: (key) => data.get(key) ?? null,
        setItem: (key, value) => {
          data.set(key, String(value));
        },
        removeItem: (key) => {
          data.delete(key);
        },
        clear: () => {
          data.clear();
        },
      };
      vi.stubGlobal("localStorage", storage);
    }

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("tắt gợi ý AI -> bỏ qua Gemini dù có API key, dùng quy tắc từ khoá", async () => {
      stubLocalStorage({ "xuxinh.useAiSuggestions": "false" });
      const fetchFn = vi.fn<typeof fetch>();

      const result = await classifyDescription(TEA_DESCRIPTION, {
        apiKey: API_KEY,
        fetchFn,
      });

      expect(fetchFn).not.toHaveBeenCalled();
      expect(result.category).toBe(TEA_CATEGORY);
      expect(result.source).toBe("rule");
      expect(result.isFixed).toBe(false);
      expect(result).toHaveProperty("matchedKeyword");
    });

    it("bật lại gợi ý AI -> gọi Gemini như hành vi cũ", async () => {
      stubLocalStorage({ "xuxinh.useAiSuggestions": "true" });
      const fetchFn = fetchReturning(() =>
        jsonResponse(geminiPayload('{"category":"Di chuyển","isFixed":false}')),
      );

      const result = await classifyDescription("vé xe bus", {
        apiKey: API_KEY,
        fetchFn,
      });

      expect(fetchFn).toHaveBeenCalledTimes(1);
      expect(result).toEqual({
        category: "Di chuyển",
        source: "ai",
        isFixed: false,
      });
    });
  });
});
