import { describe, expect, it } from "vitest";
import type { Category, SpendingType } from "../utils/db.ts";
import {
  createLessonSearch,
  priorityLessonForTaste,
  recommendLessons,
  searchLessons,
  type Lesson,
  type LessonRecommendation,
} from "./lessonService.ts";

const FOOD_CATEGORY: Category = "Ăn uống & Nhu yếu phẩm";
const SHOPPING_CATEGORY: Category = "Mua sắm & Phát sinh";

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

// Bộ dữ liệu mẫu cố định (nội dung bài học thật sẽ nằm ở src/data/lessons.ts).
const LESSON_BALANCED = makeLesson({
  id: "lesson-50-30-20",
  title: "Quy tắc 50/30/20",
  summary: "Cách chia thu nhập hằng tháng theo tỷ lệ 50/30/20.",
  sections: [
    {
      heading: "Phân bổ thu nhập",
      body: "Dành 50% cho nhu cầu thiết yếu, 30% cho mong muốn và 20% cho tiết kiệm.",
    },
  ],
  tasteTags: ["balanced"],
  minutes: 8,
});

const LESSON_SAVING = makeLesson({
  id: "lesson-saving-goal",
  title: "Đặt mục tiêu tích lũy",
  summary: "Lập mục tiêu tiết kiệm cụ thể và theo dõi tiến độ mỗi tháng.",
  sections: [
    {
      heading: "Mục tiêu SMART",
      body: "Chọn một mục tiêu có số tiền và thời hạn rõ ràng.",
    },
  ],
  tasteTags: ["saving"],
  categoryTags: ["Tiết kiệm & Đầu tư"],
  minutes: 6,
});

const LESSON_RELAXED = makeLesson({
  id: "lesson-impulse-control",
  title: "Kiểm soát chi tiêu bốc đồng",
  summary: "Nhận diện cơn thèm mua sắm và tạo khoảng dừng trước khi chi.",
  sections: [
    {
      heading: "Quy tắc chờ 24 giờ",
      body: "Trì hoãn món đồ mong muốn một ngày trước khi quyết định.",
    },
  ],
  tasteTags: ["relaxed"],
  categoryTags: ["Mua sắm & Phát sinh"],
  minutes: 5,
});

const LESSON_FOOD = makeLesson({
  id: "lesson-food-smart",
  title: "Ăn uống thông minh",
  summary: "Lên kế hoạch bữa ăn để kiểm soát nhóm ăn uống.",
  sections: [
    {
      heading: "Đi chợ có danh sách",
      body: "Ghi danh sách trước khi đi chợ để tránh mua thêm đồ không cần.",
    },
  ],
  categoryTags: [FOOD_CATEGORY],
  minutes: 10,
});

const LESSON_GENERAL = makeLesson({
  id: "lesson-track-daily",
  title: "Ghi chép chi tiêu mỗi ngày",
  summary: "Ghi lại mọi khoản chi để biết tiền đi đâu.",
  sections: [
    {
      heading: "Ba phút mỗi tối",
      body: "Dành ba phút cuối ngày để ghi lại các khoản đã chi.",
    },
  ],
  minutes: 4,
});

const FIXTURES: readonly Lesson[] = [
  LESSON_BALANCED,
  LESSON_RELAXED,
  LESSON_GENERAL,
  LESSON_SAVING,
  LESSON_FOOD,
];

function recById(
  recommendations: LessonRecommendation[],
  id: string,
): LessonRecommendation {
  const found = recommendations.find((item) => item.lesson.id === id);
  if (!found) throw new Error(`Thiếu bài học ${id}`);
  return found;
}

describe("priorityLessonForTaste", () => {
  it.each([
    { tasteType: "balanced", expected: LESSON_BALANCED },
    { tasteType: "saving", expected: LESSON_SAVING },
    { tasteType: "relaxed", expected: LESSON_RELAXED },
  ] satisfies Array<{ tasteType: SpendingType; expected: Lesson }>)(
    "$tasteType -> tìm thấy bài ưu tiên theo tiêu đề",
    ({ tasteType, expected }) => {
      expect(priorityLessonForTaste(FIXTURES, tasteType)).toBe(expected);
    },
  );

  it("không có bài khớp tiêu đề ưu tiên -> null", () => {
    const withoutBalanced = FIXTURES.filter(
      (lesson) => lesson.id !== LESSON_BALANCED.id,
    );

    expect(priorityLessonForTaste(withoutBalanced, "balanced")).toBeNull();
  });

  it("danh sách rỗng -> null", () => {
    expect(priorityLessonForTaste([], "saving")).toBeNull();
    expect(priorityLessonForTaste([], "relaxed")).toBeNull();
  });
});

describe("recommendLessons", () => {
  it("balanced + Ăn uống vượt ngân sách: bài ưu tiên đứng đầu", () => {
    const result = recommendLessons(FIXTURES, {
      tasteType: "balanced",
      overBudgetCategories: [FOOD_CATEGORY],
    });

    expect(result).toHaveLength(FIXTURES.length);
    expect(result.map((item) => item.lesson.id)).toEqual([
      LESSON_BALANCED.id,
      LESSON_FOOD.id,
      LESSON_GENERAL.id,
      LESSON_RELAXED.id,
      LESSON_SAVING.id,
    ]);

    const balanced = recById(result, LESSON_BALANCED.id);
    expect(balanced.score).toBe(4); // +3 tiêu đề ưu tiên, +1 khẩu vị
    expect(balanced.isPriorityForTaste).toBe(true);
    expect(balanced.reasons).toContain("Ưu tiên cho khẩu vị Cân bằng");
    expect(balanced.reasons).toContain("Bài học ưu tiên cho khẩu vị Cân bằng");
    expect(balanced.reasons).toHaveLength(2);

    const food = recById(result, LESSON_FOOD.id);
    expect(food.score).toBe(2); // +2 nhóm đang vượt ngân sách
    expect(food.isPriorityForTaste).toBe(false);
    expect(food.reasons).toEqual([
      "Nhóm Ăn uống & Nhu yếu phẩm đang vượt ngân sách",
    ]);

    const general = recById(result, LESSON_GENERAL.id);
    expect(general.score).toBe(0);
    expect(general.reasons).toEqual([]);
    expect(general.isPriorityForTaste).toBe(false);
  });

  it("saving: bài tích lũy đứng đầu", () => {
    const result = recommendLessons(FIXTURES, { tasteType: "saving" });

    expect(result[0]?.lesson.id).toBe(LESSON_SAVING.id);
    const saving = recById(result, LESSON_SAVING.id);
    expect(saving.score).toBe(4);
    expect(saving.isPriorityForTaste).toBe(true);
    expect(saving.reasons).toContain("Ưu tiên cho khẩu vị Tiết kiệm");
    expect(saving.reasons).toHaveLength(2);
  });

  it("relaxed: bài kiểm soát bốc đồng đứng đầu", () => {
    const result = recommendLessons(FIXTURES, { tasteType: "relaxed" });

    expect(result[0]?.lesson.id).toBe(LESSON_RELAXED.id);
    const relaxed = recById(result, LESSON_RELAXED.id);
    expect(relaxed.score).toBe(4);
    expect(relaxed.isPriorityForTaste).toBe(true);
    expect(relaxed.reasons).toContain("Ưu tiên cho khẩu vị Thoải mái");
  });

  it("bài đã hoàn thành vẫn có mặt, thêm lý do Đã hoàn thành", () => {
    const result = recommendLessons(FIXTURES, {
      tasteType: "balanced",
      overBudgetCategories: [FOOD_CATEGORY],
      completedLessonIds: [LESSON_FOOD.id],
    });

    expect(result.map((item) => item.lesson.id)).toContain(LESSON_FOOD.id);
    const food = recById(result, LESSON_FOOD.id);
    expect(food.score).toBe(2);
    expect(food.reasons).toEqual([
      "Nhóm Ăn uống & Nhu yếu phẩm đang vượt ngân sách",
      "Đã hoàn thành",
    ]);
  });

  it("completedLessonIds dạng Set cũng hoạt động và không đổi điểm", () => {
    const result = recommendLessons(FIXTURES, {
      tasteType: "balanced",
      completedLessonIds: new Set([LESSON_BALANCED.id]),
    });

    const balanced = recById(result, LESSON_BALANCED.id);
    expect(balanced.score).toBe(4);
    expect(balanced.isPriorityForTaste).toBe(true);
    expect(balanced.reasons).toContain("Ưu tiên cho khẩu vị Cân bằng");
    expect(balanced.reasons).toContain("Đã hoàn thành");
  });

  it("mỗi nhóm vượt ngân sách khác nhau cộng +2, trùng lặp chỉ tính một lần", () => {
    const lesson = makeLesson({
      id: "lesson-dup",
      title: "Ăn uống tiết kiệm",
      categoryTags: [FOOD_CATEGORY, FOOD_CATEGORY, SHOPPING_CATEGORY],
    });

    const oneCategory = recommendLessons([lesson], {
      tasteType: "balanced",
      overBudgetCategories: [FOOD_CATEGORY, FOOD_CATEGORY],
    });
    const oneRec = recById(oneCategory, lesson.id);
    expect(oneRec.score).toBe(2);
    expect(oneRec.reasons).toEqual([
      "Nhóm Ăn uống & Nhu yếu phẩm đang vượt ngân sách",
    ]);

    const twoCategories = recommendLessons([lesson], {
      tasteType: "balanced",
      overBudgetCategories: [FOOD_CATEGORY, SHOPPING_CATEGORY],
    });
    const twoRec = recById(twoCategories, lesson.id);
    expect(twoRec.score).toBe(4);
    expect(twoRec.reasons).toEqual([
      "Nhóm Ăn uống & Nhu yếu phẩm đang vượt ngân sách",
      "Nhóm Mua sắm & Phát sinh đang vượt ngân sách",
    ]);
  });

  it("điểm bằng nhau -> ít phút hơn đứng trước", () => {
    const result = recommendLessons(FIXTURES, { tasteType: "balanced" });

    // Các bài 0 điểm: general (4 phút), relaxed (5), saving (6), food (10).
    expect(
      result.filter((item) => item.score === 0).map((item) => item.lesson.id),
    ).toEqual([
      LESSON_GENERAL.id,
      LESSON_RELAXED.id,
      LESSON_SAVING.id,
      LESSON_FOOD.id,
    ]);
  });

  it("cùng điểm, cùng số phút -> xếp theo tiêu đề", () => {
    const beta = makeLesson({ id: "b", title: "Beta", minutes: 5 });
    const alpha = makeLesson({ id: "a", title: "Alpha", minutes: 5 });

    const result = recommendLessons([beta, alpha], { tasteType: "balanced" });

    expect(result.map((item) => item.lesson.id)).toEqual(["a", "b"]);
  });

  it("cùng điểm, phút, tiêu đề -> xếp theo id", () => {
    const second = makeLesson({
      id: "lesson-b",
      title: "Cùng tên",
      minutes: 5,
    });
    const first = makeLesson({
      id: "lesson-a",
      title: "Cùng tên",
      minutes: 5,
    });

    const result = recommendLessons([second, first], {
      tasteType: "balanced",
    });

    expect(result.map((item) => item.lesson.id)).toEqual([
      "lesson-a",
      "lesson-b",
    ]);
  });

  it("không sửa đổi mảng đầu vào và trả về mảng mới", () => {
    const input = [...FIXTURES];
    const snapshot = input.map((lesson) => lesson.id);

    const result = recommendLessons(input, {
      tasteType: "balanced",
      overBudgetCategories: [FOOD_CATEGORY],
      completedLessonIds: [LESSON_FOOD.id],
    });

    expect(result).not.toBe(input);
    expect(input.map((lesson) => lesson.id)).toEqual(snapshot);
    expect(input).toEqual([...FIXTURES]);

    const reversed = [...FIXTURES].reverse();
    const reversedSnapshot = reversed.map((lesson) => lesson.id);
    recommendLessons(reversed, { tasteType: "saving" });
    expect(reversed.map((lesson) => lesson.id)).toEqual(reversedSnapshot);
  });

  it("danh sách rỗng -> mảng rỗng", () => {
    expect(recommendLessons([], { tasteType: "balanced" })).toEqual([]);
  });
});

describe("searchLessons", () => {
  it('"quy tac 50/30/20" (không dấu) tìm thấy bài 50/30/20', () => {
    expect(
      searchLessons(FIXTURES, "quy tac 50/30/20").map((lesson) => lesson.id),
    ).toEqual([LESSON_BALANCED.id]);
  });

  it('"tich luy" tìm thấy bài tích lũy', () => {
    expect(
      searchLessons(FIXTURES, "tich luy").map((lesson) => lesson.id),
    ).toEqual([LESSON_SAVING.id]);
  });

  it("truy vấn rỗng -> trả bản sao đầy đủ, đúng thứ tự đầu vào", () => {
    const result = searchLessons(FIXTURES, "");
    expect(result.map((lesson) => lesson.id)).toEqual(
      FIXTURES.map((lesson) => lesson.id),
    );
    expect(result).not.toBe(FIXTURES);

    const blank = searchLessons(FIXTURES, "   ");
    expect(blank.map((lesson) => lesson.id)).toEqual(
      FIXTURES.map((lesson) => lesson.id),
    );
    expect(blank).not.toBe(FIXTURES);
  });

  it("truy vấn vô nghĩa -> []", () => {
    expect(searchLessons(FIXTURES, "zzz khong ton tai")).toEqual([]);
  });

  it("truy vấn chỉ gồm dấu câu -> []", () => {
    expect(searchLessons(FIXTURES, "!!! ...")).toEqual([]);
  });

  it("bỏ qua hoa thường, khoảng trắng thừa và tìm trong nội dung", () => {
    expect(
      searchLessons(FIXTURES, "  DANH   SACH ").map((lesson) => lesson.id),
    ).toEqual([LESSON_FOOD.id]);
    expect(
      searchLessons(FIXTURES, "TÍCH   LŨY").map((lesson) => lesson.id),
    ).toEqual([LESSON_SAVING.id]);
    expect(
      searchLessons(FIXTURES, "ba phut").map((lesson) => lesson.id),
    ).toEqual([LESSON_GENERAL.id]);
  });

  it("mọi từ trong truy vấn đều phải xuất hiện", () => {
    // "quy" có trong cả bài balanced và relaxed, nhưng "50" chỉ có ở balanced.
    expect(
      searchLessons(FIXTURES, "quy 50").map((lesson) => lesson.id),
    ).toEqual([LESSON_BALANCED.id]);
    expect(
      searchLessons(FIXTURES, "quy tac bo dong").map((lesson) => lesson.id),
    ).toEqual([LESSON_RELAXED.id]);
  });
});

describe("createLessonSearch", () => {
  it("tái sử dụng nội dung nhưng giữ thứ tự và kết quả riêng cho mỗi lần gõ", () => {
    const lessons = [LESSON_RELAXED, LESSON_BALANCED, LESSON_FOOD];
    const search = createLessonSearch(lessons);
    expect(search("   ")).toEqual(lessons);
    expect(search("quy")).toEqual([LESSON_RELAXED, LESSON_BALANCED]);
    expect(search("QUY tắc 50")).toEqual([LESSON_BALANCED]);
    expect(search("...")).toEqual([]);
    expect(search("danh sach")).toEqual([LESSON_FOOD]);
    expect(search("")).not.toBe(lessons);
  });

  it("tìm theo chủ đề và nguồn, không dùng nhầm dữ liệu giữa hai danh sách", () => {
    const lesson = makeLesson({
      id: "test",
      title: "Tiền",
      topic: "Đầu tư",
      sourceTitle: "Tài liệu ABC",
    });
    const search = createLessonSearch([lesson]);
    expect(search("abc dau tu")).toEqual([lesson]);
    expect(createLessonSearch([{ ...lesson, topic: "Vay" }])("dau tu")).toEqual(
      [],
    );
  });
});
