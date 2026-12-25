import { describe, expect, it, vi } from "vitest";
import { LESSONS } from "../data/lessons.ts";
import type { Budget, Expense, Profile } from "../utils/db.ts";
import {
  applyLessonPicks,
  getLessonPicks,
  lessonContext,
  lessonRequest,
} from "./lessonAi.ts";
import { recommendLessons } from "./lessonService.ts";
import { classifyTaste } from "./tasteService.ts";
import { GEMINI_ENDPOINT } from "./geminiClient.ts";

const month = "2026-09";
const answers = { q1: 4, q2: 2, q3: 3, q4: 3, q5: 3, q6: 3, q7: 2, q8: 4 };
const profile: Profile = {
  id: "me",
  type: "balanced",
  answers,
  updatedAt: "private-time",
};
const budget: Budget = {
  month,
  total: 5_000_000,
  categoryLimits: { "Học tập": 1_000_000 },
};
const expense: Expense = {
  id: 1,
  category: "Học tập",
  date: month + "-02",
  amount: 825_123,
  description: "PRIVATE_TEXT",
  source: "user",
  isFixed: true,
};
const apiKey = "fake-test-key";
const context = lessonContext(profile, month, budget, [expense]);
const request = lessonRequest(context, LESSONS, new Set());
const local = recommendLessons(LESSONS, {
  tasteType: profile.type,
  overBudgetCategories: context.overBudgetCategories,
});
const id = local[local.length - 1]!.lesson.id;
const suggestion = {
  id,
  questionId: "q1",
  reason:
    "Bạn thường mua ngay món mình thích, bài này giúp bạn cân nhắc trước khi chi.",
};
function reply(recommendations: unknown[], status = 200) {
  const text = JSON.stringify({ recommendations });
  return vi.fn<typeof fetch>(async () =>
    Response.json(
      { candidates: [{ content: { parts: [{ text }] } }] },
      { status },
    ),
  );
}

describe("Dữ liệu gợi ý từ khảo sát", () => {
  it("gợi ý không dùng nội dung hay đáp án của phần kiểm tra", () => {
    const withoutSections = LESSONS.map((lesson) => ({
      ...lesson,
      sections: [],
    }));
    expect(lessonRequest(context, withoutSections, new Set()).prompt).toBe(
      request.prompt,
    );
  });
  it("phân biệt hai bộ câu trả lời cùng điểm và giữ nguyên tần suất câu đảo", () => {
    const other = { ...answers, q1: 2, q2: 4 };
    expect(classifyTaste(answers)).toEqual(classifyTaste(other));
    const second = lessonContext(
      { ...profile, answers: other },
      month,
      budget,
      [expense],
    );
    expect(lessonRequest(second, LESSONS, new Set()).prompt).not.toEqual(
      request.prompt,
    );
    expect(context.survey).toHaveLength(8);
    expect(context.survey[6]).toMatchObject({ id: "q7", answer: "Hiếm khi" });
    expect(context.survey[7]).toMatchObject({
      id: "q8",
      answer: "Thường xuyên",
    });
    expect(
      lessonContext({ ...profile, type: "saving" }, month, null, []),
    ).toMatchObject({
      taste: "Tiết kiệm",
      survey: context.survey,
    });
  });

  it("chỉ tổng hợp đúng tháng, loại chi trả nợ và tách tiền tiết kiệm", () => {
    const summary = lessonContext(profile, month, budget, [
      expense,
      { ...expense, category: "Di chuyển", isFixed: false },
      { ...expense, category: "Tiết kiệm & Đầu tư", amount: 500000 },
      { ...expense, category: "Thanh toán nợ / Trả sau" },
      { ...expense, date: "2026-08-10" },
    ]);
    expect(summary.monthly).toMatchObject({
      fixedSharePct: 50,
      budgetUsedPct: 43,
      savingsPctOfBudget: 10,
    });
    expect(summary.monthly.categories).toHaveLength(2);
    expect(summary.monthly.categories).toContainEqual({
      category: "Học tập",
      count: 1,
      spendingSharePct: 50,
      limitUsedPct: 83,
      status: "warning",
    });
    expect(summary.overBudgetCategories).toEqual(["Học tập"]);
  });

  it("không có ngân sách vẫn tính được tần suất và tỷ trọng, không bịa hạn mức", () => {
    const { monthly } = lessonContext(profile, month, null, [expense, expense]);
    expect(monthly.budgetUsedPct).toBeNull();
    expect(monthly.categories[0]).toMatchObject({
      count: 2,
      spendingSharePct: 100,
      limitUsedPct: null,
    });
    expect(lessonContext(profile, month, null, []).monthly.categories).toEqual(
      [],
    );
  });

  it("không chuyển văn bản tùy ý hoặc câu trả lời thiếu từ bản sao lưu", () => {
    const incomplete = lessonContext(
      { ...profile, answers: { ...answers, q4: "private-answer" } },
      month,
      null,
      [],
    );
    expect(incomplete.survey).toEqual([]);
    const req = lessonRequest(incomplete, LESSONS, new Set());
    expect(req.prompt).not.toContain("private-answer");
  });
});

describe("Chọn bài bằng Gemini và dự phòng trên thiết bị", () => {
  it("gửi đúng dữ liệu, ghép lý do với câu trả lời gốc và giữ các bài còn lại", async () => {
    const fetchFn = reply([suggestion]);
    const picks = await getLessonPicks(request, { apiKey, fetchFn });
    expect(fetchFn).toHaveBeenCalledOnce();
    const [url, init] = fetchFn.mock.calls[0]!;
    expect(url).toBe(GEMINI_ENDPOINT);
    expect(new Headers(init?.headers).get("x-goog-api-key")).toBe(apiKey);
    expect(init).toMatchObject({
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
      referrerPolicy: "no-referrer",
    });
    const body = String(init?.body);
    for (const secret of [
      apiKey,
      expense.description,
      expense.date,
      String(expense.amount),
      String(budget.total),
      profile.updatedAt,
    ])
      expect(body).not.toContain(secret);
    expect(body).toContain("Tôi mua ngay món mình thích.");
    expect(body).toContain("Thường xuyên");
    const ranked = applyLessonPicks(local, picks);
    expect(ranked[0]).toMatchObject({
      lesson: { id },
      ai: {
        reason: suggestion.reason,
        evidence: "“Tôi mua ngay món mình thích.” — Thường xuyên",
      },
    });
    expect(ranked.slice(1)).toEqual(
      local.filter((item) => item.lesson.id !== id),
    );
    expect(local.some((item) => item.ai)).toBe(false);
  });

  it("chỉ gửi danh sách chưa học trừ khi đã học hết", async () => {
    const req = lessonRequest(context, LESSONS, new Set([id]));
    expect(req.ids).not.toContain(id);
    expect(
      await getLessonPicks(req, { apiKey, fetchFn: reply([suggestion]) }),
    ).toBeNull();
    expect(lessonRequest(context, LESSONS, new Set(request.ids)).ids).toEqual(
      request.ids,
    );
  });

  it("không yêu cầu dẫn chứng khảo sát nếu người dùng tự chọn khẩu vị", async () => {
    const manual = lessonRequest(
      lessonContext({ ...profile, answers: {} }, month, null, []),
      LESSONS,
      new Set(),
    );
    const pick = {
      id,
      reason:
        "Với khẩu vị Cân bằng, bạn có thể bắt đầu bằng việc chia ngân sách.",
    };
    const result = await getLessonPicks(manual, {
      apiKey,
      fetchFn: reply([pick]),
    });
    expect(result?.[0]).toMatchObject(pick);
    expect(result?.[0]?.evidence).toBeUndefined();
    expect(
      await getLessonPicks(manual, { apiKey, fetchFn: reply([suggestion]) }),
    ).toBeNull();
  });

  it("xếp đúng ba bài AI trước các bài khác và không tạo bản sao", async () => {
    const preferred = local
      .slice(-3)
      .reverse()
      .map((entry, i) => ({
        id: entry.lesson.id,
        questionId: "q" + (i + 1),
        reason: "Lý do cá nhân cho bài thứ " + (i + 1),
      }));
    const picks = await getLessonPicks(request, {
      apiKey,
      fetchFn: reply(preferred),
    });
    const result = applyLessonPicks(local, picks);
    expect(result.slice(0, 3).map((item) => item.lesson.id)).toEqual(
      preferred.map((item) => item.id),
    );
    expect(result.filter((item) => item.ai)).toHaveLength(3);
    expect(result.slice(3)).toEqual(local.slice(0, -3));
    expect(result).toHaveLength(local.length);
  });
  it.each([null, "", "   "])(
    "thiếu khóa %j thì không gọi mạng",
    async (key) => {
      const fetchFn = reply([suggestion]);
      expect(
        applyLessonPicks(
          local,
          await getLessonPicks(request, { apiKey: key, fetchFn }),
        ),
      ).toBe(local);
      expect(fetchFn).not.toHaveBeenCalled();
    },
  );
  it.each([
    { name: "không có bài", items: [] },
    { name: "mã lạ", items: [{ ...suggestion, id: "other" }] },
    { name: "trùng bài", items: [suggestion, suggestion] },
    { name: "sai mã câu hỏi", items: [{ ...suggestion, questionId: "q9" }] },
    { name: "thiếu căn cứ", items: [{ ...suggestion, questionId: undefined }] },
    { name: "lý do rỗng", items: [{ ...suggestion, reason: "    " }] },
    {
      name: "chứa liên kết",
      items: [{ ...suggestion, reason: "Mở https://example.com" }],
    },
    { name: "vượt hạn mức", items: [suggestion], status: 429 },
  ])("trả về đúng xếp hạng cũ nếu $name", async ({ items, status }) => {
    const picks = await getLessonPicks(request, {
      apiKey,
      fetchFn: reply(items, status),
    });
    expect(picks).toBeNull();
    expect(applyLessonPicks(local, picks)).toBe(local);
  });

  it("không treo khi mất mạng, JSON hỏng hoặc hết thời gian", async () => {
    for (const fetchFn of [
      async () => {
        throw new Error("offline");
      },
      async () => new Response("not json"),
      async () => new Promise<Response>(() => {}),
    ]) {
      expect(
        await getLessonPicks(request, { apiKey, fetchFn, timeoutMs: 25 }),
      ).toBeNull();
    }
  });
  it("dừng yêu cầu cũ khi chuyển màn hình hoặc thay hồ sơ", async () => {
    const controller = new AbortController();
    const fetchFn = vi.fn<typeof fetch>(() => new Promise<Response>(() => {}));
    const result = getLessonPicks(request, {
      apiKey,
      fetchFn,
      signal: controller.signal,
    });
    controller.abort();
    expect(await result).toBeNull();
    expect(fetchFn.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  });
});
