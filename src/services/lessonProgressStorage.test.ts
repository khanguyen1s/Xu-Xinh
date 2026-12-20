import { describe, expect, it } from "vitest";
import {
  markLessonCompleted,
  unmarkLessonCompleted,
} from "./lessonProgressStorage.ts";

// Node không có IndexedDB nên chỉ kiểm tra các ca validate-first: lỗi nhập
// liệu phải ném Error "Thiếu mã bài học" trước khi chạm Dexie. Các ca ghi DB
// thành công không chạy được ở đây.

const MISSING_LESSON_ID = "Thiếu mã bài học";

const INVALID_LESSON_IDS = ["", "   ", "\t\n"];

describe("markLessonCompleted — validate trước khi ghi DB", () => {
  it.each(INVALID_LESSON_IDS)(
    "mã bài học rỗng/khoảng trắng (%j) -> Error Thiếu mã bài học",
    async (lessonId) => {
      await expect(markLessonCompleted(lessonId)).rejects.toThrow(
        MISSING_LESSON_ID,
      );
    },
  );
});

describe("unmarkLessonCompleted — validate trước khi xoá khỏi DB", () => {
  it.each(INVALID_LESSON_IDS)(
    "mã bài học rỗng/khoảng trắng (%j) -> Error Thiếu mã bài học",
    async (lessonId) => {
      await expect(unmarkLessonCompleted(lessonId)).rejects.toThrow(
        MISSING_LESSON_ID,
      );
    },
  );
});
