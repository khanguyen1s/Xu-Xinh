import { describe, expect, it } from "vitest";
import { LESSONS } from "../data/lessons.ts";
import { CHOICES, hasAnswer, scoreQuiz } from "./lessonQuiz.ts";
import { searchLessons } from "./lessonService.ts";

const quizzes = LESSONS.flatMap((lesson) =>
  lesson.sections.flatMap((section) => (section.quiz ? [section.quiz] : [])),
);
const writtenOnly = quizzes.find((quiz) =>
  quiz.every((q) => q.kind === "written"),
)!;
const jars = LESSONS.find((l) =>
  l.id.startsWith("quy-tac-6-chiec-lo"),
)!.sections.at(-1)!.quiz!;

describe("Kiểm tra lại bài trên thiết bị", () => {
  it("giữ đủ 35 câu và đáp án trong 7 tài liệu gốc", () => {
    expect(
      quizzes.map((quiz) =>
        quiz.map((q) => (q.kind === "choice" ? q.correct : "-")).join(""),
      ),
    ).toEqual(["-----", "BBAD-", "BCCA-", "BCBB-", "BBBC-", "BCBB-", "BCBB-"]);
    for (const q of quizzes.flat()) {
      expect(q.prompt.trim()).not.toBe("");
      expect(q.explanation.trim()).not.toBe("");
      if (q.kind === "choice") {
        expect(Object.keys(q.options)).toEqual([...CHOICES]);
        expect(
          Object.values(q.options).every((text) => text.trim().length > 0),
        ).toBe(true);
      }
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
  it("chặn câu chưa chọn, lựa chọn ngoài danh sách và tự luận trống", () => {
    expect(hasAnswer(jars[0]!, undefined)).toBe(false);
    expect(hasAnswer(jars[0]!, "E")).toBe(false);
    expect(hasAnswer(jars[0]!, "A")).toBe(true);
    expect(hasAnswer(jars[4]!, " \n  ")).toBe(false);
    expect(hasAnswer(jars[4]!, "  Ý kiến cá nhân ")).toBe(true);
  });
  it("chỉ chấm trắc nghiệm theo đáp án gốc, bỏ qua mọi nội dung tự luận", () => {
    expect(scoreQuiz(jars, ["B", "C", "B", "B", "A"])).toEqual({
      correct: 4,
      total: 4,
      written: 1,
    });
    expect(scoreQuiz(jars, ["A", "C", "B", "B", "B"])).toEqual({
      correct: 3,
      total: 4,
      written: 1,
    });
    expect(scoreQuiz(jars, ["A", "D", "D", "D", ""])).toEqual({
      correct: 0,
      total: 4,
      written: 1,
    });
  });
  it("không tính đúng sai cho bài toàn câu tự luận", () => {
    expect(
      scoreQuiz(
        writtenOnly,
        writtenOnly.map((q) => q.explanation),
      ),
    ).toEqual({ correct: 0, total: 0, written: 5 });
  });
});
