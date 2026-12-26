import { describe, expect, it } from "vitest";
import type { Lesson, LessonRecommendation } from "../../services/lessonService.ts";
import {
  filterLessonRecommendations,
  lessonTopic,
  uniqueLessonTopics,
} from "./lessonHelpers.ts";

function makeLesson(
  overrides: Partial<Lesson> & Pick<Lesson, "id" | "title">,
): Lesson {
  return {
    summary: "",
    sections: [],
    tasteTags: [],
    categoryTags: [],
    minutes: 5,
    ...overrides,
  };
}

function makeRecommendation(lesson: Lesson): LessonRecommendation {
  return {
    lesson,
    score: 0,
    reasons: [],
    isPriorityForTaste: false,
  };
}

const LESSON_BUDGET = makeLesson({
  id: "budget",
  title: "Lập ngân sách hằng tháng",
  topic: "Quản lý chi tiêu",
  summary: "Chia thu nhập thành các khoản rõ ràng.",
});

const LESSON_INVEST = makeLesson({
  id: "invest",
  title: "Đầu tư cơ bản cho sinh viên",
  topic: "Đầu tư",
  summary: "Hiểu rủi ro và lợi nhuận trước khi đầu tư.",
});

const LESSON_BOTH = makeLesson({
  id: "both",
  title: "Ngân sách và đầu tư",
  topic: "Đầu tư",
  summary: "Cân đối tiền chi tiêu với khoản đầu tư nhỏ.",
});

const LESSONS_FIXTURE: readonly Lesson[] = [
  LESSON_BUDGET,
  LESSON_INVEST,
  LESSON_BOTH,
];

describe("uniqueLessonTopics", () => {
  it("suy chủ đề duy nhất theo thứ tự xuất hiện đầu tiên", () => {
    const lessons = [
      makeLesson({ id: "a", title: "A", categoryTags: ["Học tập"] }),
      makeLesson({ id: "b", title: "B", topic: "Đầu tư" }),
      makeLesson({ id: "c", title: "C", categoryTags: ["Học tập"] }),
      makeLesson({ id: "d", title: "D", tasteTags: ["saving"] }),
    ];

    expect(uniqueLessonTopics(lessons)).toEqual([
      "Học tập",
      "Đầu tư",
      "Tiết kiệm",
    ]);
  });

  it("trả mảng rỗng khi không có bài học", () => {
    expect(uniqueLessonTopics([])).toEqual([]);
  });

  it("khớp với chủ đề hiển thị trên từng thẻ bài học", () => {
    const topics = uniqueLessonTopics(LESSONS_FIXTURE);
    expect(topics).toEqual(["Quản lý chi tiêu", "Đầu tư"]);
    for (const lesson of LESSONS_FIXTURE) {
      expect(topics).toContain(lessonTopic(lesson));
    }
  });
});

describe("filterLessonRecommendations", () => {
  // Cố ý khác thứ tự LESSONS để kiểm tra bộ lọc giữ thứ tự gợi ý đầu vào.
  const recommendations = [
    makeRecommendation(LESSON_BOTH),
    makeRecommendation(LESSON_BUDGET),
    makeRecommendation(LESSON_INVEST),
  ];

  it("tìm kiếm không dấu giữ thứ tự gợi ý và kết hợp AND với chủ đề", () => {
    expect(
      filterLessonRecommendations(
        recommendations,
        LESSONS_FIXTURE,
        "ngan sach",
        null,
      ).map((item) => item.lesson.id),
    ).toEqual(["both", "budget"]);

    expect(
      filterLessonRecommendations(
        recommendations,
        LESSONS_FIXTURE,
        "ngan sach",
        "Đầu tư",
      ).map((item) => item.lesson.id),
    ).toEqual(["both"]);
  });

  it("chỉ lọc chủ đề khi từ khoá rỗng hoặc chỉ có khoảng trắng", () => {
    expect(
      filterLessonRecommendations(
        recommendations,
        LESSONS_FIXTURE,
        "   ",
        "Đầu tư",
      ).map((item) => item.lesson.id),
    ).toEqual(["both", "invest"]);
  });

  it("trả rỗng khi truy vấn chỉ có dấu câu, không khớp bài nào", () => {
    expect(
      filterLessonRecommendations(
        recommendations,
        LESSONS_FIXTURE,
        "!!!",
        null,
      ),
    ).toEqual([]);
    expect(
      filterLessonRecommendations(
        recommendations,
        LESSONS_FIXTURE,
        "khong co bai nay",
        null,
      ),
    ).toEqual([]);
  });

  it("mặc định (từ khoá rỗng, không chủ đề) trả lại toàn bộ danh sách", () => {
    expect(
      filterLessonRecommendations(
        recommendations,
        LESSONS_FIXTURE,
        "",
        null,
      ).map((item) => item.lesson.id),
    ).toEqual(["both", "budget", "invest"]);
  });
});
