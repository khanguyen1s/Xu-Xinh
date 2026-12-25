import { afterEach, describe, expect, it, vi } from "vitest";
import { db, type Profile } from "../utils/db.ts";
import {
  LIKERT_OPTIONS,
  SURVEY_QUESTIONS,
  classifyTaste,
  skipTasteSurvey,
  updateTastePreference,
  tasteResultFromProfile,
  type TasteAnswers,
} from "./tasteService.ts";

// Bảng điểm biên theo Plan.md §4: q1–q4 tính thuận, q5–q8 đảo (6 - điểm).
// Các mốc đã tính tay: xem tổng ở từng case.
const cases: {
  name: string;
  answers: TasteAnswers;
  score: number;
  type: string;
}[] = [
  {
    name: "8 điểm — Tiết kiệm (mốc dưới)",
    answers: { q1: 1, q2: 1, q3: 1, q4: 1, q5: 5, q6: 5, q7: 5, q8: 5 },
    score: 8,
    type: "saving",
  },
  {
    name: "18 điểm — Tiết kiệm (mốc trên)",
    answers: { q1: 3, q2: 3, q3: 2, q4: 2, q5: 4, q6: 4, q7: 4, q8: 4 },
    score: 18,
    type: "saving",
  },
  {
    name: "19 điểm — Cân bằng (mốc dưới)",
    answers: { q1: 3, q2: 3, q3: 3, q4: 2, q5: 4, q6: 4, q7: 4, q8: 4 },
    score: 19,
    type: "balanced",
  },
  {
    name: "29 điểm — Cân bằng (mốc trên)",
    answers: { q1: 5, q2: 5, q3: 5, q4: 5, q5: 3, q6: 3, q7: 4, q8: 5 },
    score: 29,
    type: "balanced",
  },
  {
    name: "30 điểm — Thoải mái (mốc dưới)",
    answers: { q1: 5, q2: 5, q3: 5, q4: 5, q5: 3, q6: 3, q7: 3, q8: 5 },
    score: 30,
    type: "relaxed",
  },
  {
    name: "40 điểm — Thoải mái (mốc trên)",
    answers: { q1: 5, q2: 5, q3: 5, q4: 5, q5: 1, q6: 1, q7: 1, q8: 1 },
    score: 40,
    type: "relaxed",
  },
];

describe("dữ liệu khảo sát (seam surveyQuestions)", () => {
  it("có đúng 8 câu, id không trùng, q5–q8 đảo điểm", () => {
    expect(SURVEY_QUESTIONS).toHaveLength(8);
    expect(new Set(SURVEY_QUESTIONS.map((q) => q.id)).size).toBe(8);
    expect(SURVEY_QUESTIONS.filter((q) => q.reversed).map((q) => q.id)).toEqual(
      ["q5", "q6", "q7", "q8"],
    );
  });

  it("thang Likert đủ 1–5", () => {
    expect(LIKERT_OPTIONS.map((o) => o.value)).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("classifyTaste", () => {
  it.each(cases)("$name", ({ answers, score, type }) => {
    const result = classifyTaste(answers);
    expect(result.score).toBe(score);
    expect(result.type).toBe(type);
    expect(result.minScore).toBe(8);
    expect(result.maxScore).toBe(40);
  });

  it("thiếu câu trả lời thì ném lỗi theo id câu", () => {
    const answers: TasteAnswers = {
      q1: 3,
      q2: 3,
      // thiếu q3
      q4: 3,
      q5: 3,
      q6: 3,
      q7: 3,
      q8: 3,
    };
    expect(() => classifyTaste(answers)).toThrow("Chưa trả lời câu hỏi q3");
  });

  it.each([0, 6, 2.5])("điểm ngoài thang (%s) thì ném lỗi", (bad) => {
    const answers: TasteAnswers = {
      q1: bad,
      q2: 3,
      q3: 3,
      q4: 3,
      q5: 3,
      q6: 3,
      q7: 3,
      q8: 3,
    };
    expect(() => classifyTaste(answers)).toThrow(
      "Đáp án không hợp lệ cho câu hỏi q1",
    );
  });
});

describe("Tự chọn khẩu vị", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(["saving", "balanced", "relaxed"] as const)(
    "lưu %s khi bỏ qua và không tạo điểm khảo sát",
    async (type) => {
      const put = vi.spyOn(db.profile, "put").mockResolvedValue("me");
      const result = await skipTasteSurvey(type);
      expect(result).toMatchObject({ type, score: null });
      expect(put).toHaveBeenCalledWith({
        id: "me",
        type,
        answers: {},
        updatedAt: expect.any(String),
      });
    },
  );

  it("Cài đặt chỉ cập nhật loại và thời gian, giữ lại câu trả lời", async () => {
    const update = vi.spyOn(db.profile, "update").mockResolvedValue(1);
    await updateTastePreference("relaxed");
    expect(update).toHaveBeenCalledExactlyOnceWith("me", {
      type: "relaxed",
      updatedAt: expect.any(String),
    });
  });

  it("không báo đã lưu nếu hồ sơ vừa bị xóa", async () => {
    vi.spyOn(db.profile, "update").mockResolvedValue(0);
    await expect(updateTastePreference("saving")).rejects.toThrow("hồ sơ");
  });

  it("không ghép điểm cũ với mức mới không tương ứng", () => {
    const profile: Profile = {
      id: "me",
      type: "relaxed",
      answers: cases[0].answers,
      updatedAt: new Date().toISOString(),
    };
    expect(tasteResultFromProfile(profile)).toMatchObject({
      type: "relaxed",
      score: null,
      savingRatePercent: 10,
      warningThresholdPercent: 70,
    });
    expect(tasteResultFromProfile({ ...profile, type: "saving" }).score).toBe(
      8,
    );
    expect(
      tasteResultFromProfile({ ...profile, answers: {} }).score,
    ).toBeNull();
  });
});
