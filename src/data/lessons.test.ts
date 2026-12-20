import { describe, expect, it } from "vitest";
import { priorityLessonForTaste } from "../services/lessonService.ts";
import { CATEGORIES, type Category } from "../utils/db.ts";
import { LESSONS } from "./lessons.ts";

const TASTE_TYPES = ["saving", "balanced", "relaxed"] as const;

describe("LESSONS — dữ liệu bài học", () => {
  it("có ít nhất một bài học", () => {
    expect(LESSONS.length).toBeGreaterThan(0);
  });

  it("id không trùng nhau", () => {
    const ids = LESSONS.map((lesson) => lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(LESSONS.map((lesson) => ({ id: lesson.id, lesson })))(
    "$id: tiêu đề và tóm tắt không rỗng",
    ({ lesson }) => {
      expect(lesson.title.trim()).not.toBe("");
      expect(lesson.summary.trim()).not.toBe("");
    },
  );

  it.each(LESSONS.map((lesson) => ({ id: lesson.id, lesson })))(
    "$id: có ít nhất một mục với tiêu đề và nội dung không rỗng",
    ({ lesson }) => {
      expect(lesson.sections.length).toBeGreaterThanOrEqual(1);
      for (const section of lesson.sections) {
        expect(section.heading.trim()).not.toBe("");
        expect(section.body.trim()).not.toBe("");
      }
    },
  );

  it.each(LESSONS.map((lesson) => ({ id: lesson.id, lesson })))(
    "$id: số phút đọc dương",
    ({ lesson }) => {
      expect(lesson.minutes).toBeGreaterThan(0);
    },
  );

  it.each(LESSONS.map((lesson) => ({ id: lesson.id, lesson })))(
    "$id: tasteTags chỉ thuộc 3 kiểu khẩu vị",
    ({ lesson }) => {
      for (const tag of lesson.tasteTags) {
        expect(TASTE_TYPES).toContain(tag);
      }
    },
  );

  it.each(LESSONS.map((lesson) => ({ id: lesson.id, lesson })))(
    "$id: categoryTags chỉ thuộc CATEGORIES",
    ({ lesson }) => {
      const knownCategories = new Set<string>(CATEGORIES);
      for (const tag of lesson.categoryTags) {
        expect(knownCategories.has(tag as Category)).toBe(true);
      }
    },
  );

  it("có bài ưu tiên cho khẩu vị balanced", () => {
    expect(priorityLessonForTaste(LESSONS, "balanced")).not.toBeNull();
  });
});
