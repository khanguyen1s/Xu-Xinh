import { describe, expect, it } from "vitest";
import { LESSONS } from "../data/lessons.ts";
import { CHOICES, hasAnswer, scoreQuiz } from "./lessonQuiz.ts";
import { searchLessons } from "./lessonService.ts";

const quizzes = LESSONS.flatMap((lesson) =>
  lesson.sections.flatMap((section) => (section.quiz ? [section.quiz] : [])),
);
const jars = LESSONS.find((l) =>
  l.id.startsWith("quy-tac-6-chiec-lo"),
)!.sections.at(-1)!.quiz!;

describe("Kiểm tra lại bài trên thiết bị", () => {
  it("giữ 24 câu trắc nghiệm và đáp án của 6 bài", () => {
    expect(quizzes.map((qs) => qs.map((q) => q.correct).join(""))).toEqual([
      "BBAD",
      "BCCA",
      "BCBB",
      "BBBC",
      "BCBB",
      "BCBB",
    ]);
    for (const q of quizzes.flat()) {
      expect(q.kind).toBe("choice");
      expect(q.prompt.trim()).not.toBe("");
      expect(q.explanation.trim()).not.toBe("");
      expect(Object.keys(q.options)).toEqual([...CHOICES]);
      expect(Object.values(q.options).every((t) => t.trim())).toBe(true);
    }
  });
  it("không thêm bài kiểm tra cho bài không có câu hỏi", () => {
    expect(
      LESSONS.find((l) => l.id === "quy-tac-50-30-20")!.sections.some(
        (s) => s.quiz,
      ),
    ).toBe(false);
  });
  it("vẫn tìm bài theo nội dung câu hỏi và phương án trả lời", () => {
    for (const text of ["JARS system", "Morgan Housel"]) {
      expect(
        searchLessons(LESSONS, text).some((l) =>
          l.id.startsWith("quy-tac-6-chiec-lo"),
        ),
      ).toBe(true);
    }
  });
  it("chỉ nhận lựa chọn từ A đến D", () => {
    for (const answer of [undefined, "", "E", "abc"])
      expect(hasAnswer(answer)).toBe(false);
    for (const answer of CHOICES) expect(hasAnswer(answer)).toBe(true);
  });
  it("tính điểm trên bốn câu", () => {
    expect(scoreQuiz(jars, ["B", "C", "B", "B"])).toEqual({
      correct: 4,
      total: 4,
    });
    expect(scoreQuiz(jars, ["A", "C", "B", "B"])).toEqual({
      correct: 3,
      total: 4,
    });
    expect(scoreQuiz(jars, [])).toEqual({ correct: 0, total: 4 });
  });
  it("ẩn mục kiểm tra khi không có câu trắc nghiệm", () => {
    const lesson = LESSONS.find((l) =>
      l.id.startsWith("bai-hoc-nang-luc-tai-chinh-oecd"),
    )!;
    expect(lesson.sections).toHaveLength(4);
    expect(lesson.sections.some((s) => s.quiz)).toBe(false);
  });
});
