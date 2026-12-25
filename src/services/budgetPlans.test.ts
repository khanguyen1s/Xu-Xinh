import { describe, it, expect } from "vitest";
import { CATEGORIES } from "../utils/db.ts";
import { allocateBudget, budgetFieldGroups } from "./budgetPlans.ts";
import { budgetSchema } from "../schema/budget.ts";
describe("Mẫu ngân sách", () => {
  it("chia 50/30/20", () =>
    expect(
      allocateBudget("50-30-20", 10000000).buckets.map((b) => b.amount),
    ).toEqual([5000000, 3000000, 2000000]));
  it("chia đúng sáu lọ và gộp hai khoản tích lũy", () => {
    const { buckets, limits } = allocateBudget("jars", 8000000);
    expect(buckets.map((b) => b.amount)).toEqual([
      4400000, 800000, 800000, 800000, 800000, 400000,
    ]);
    expect(limits["Tiết kiệm & Đầu tư"]).toBe(1600000);
    expect(limits["Khác"]).toBe(400000);
  });
  for (const method of ["50-30-20", "jars"] as const) {
    it.each([0, 1, 99, 3500007, Number.MAX_SAFE_INTEGER])(
      method + " giữ đủ %i đồng",
      (total) => {
        const { buckets, limits } = allocateBudget(method, total);
        expect(Object.values(limits).reduce((a, b) => a + b, 0)).toBe(total);
        expect(buckets.reduce((a, b) => a + b.amount, 0)).toBe(total);
        expect(
          budgetSchema.parse({
            method,
            total,
            month: "2026-12",
            categoryLimits: limits,
          }).method,
        ).toBe(method);
      },
    );
  }
});

describe("Khung hạn mức ngân sách", () => {
  for (const method of [null, "50-30-20", "jars"] as const) {
    it(`mỗi danh mục hiện đúng một lần khi chọn ${method ?? "Tự chia"}`, () => {
      const groups = budgetFieldGroups(method);
      const categories = groups.flatMap((group) => group.categories);
      expect(categories.sort()).toEqual([...CATEGORIES].sort());
      expect(groups[0].label).toBe("Thiết yếu");
      expect(groups[0].categories).toContain("Nhà ở & Tiện ích");
      expect(groups[0].categories).toContain("Ăn uống & Nhu yếu phẩm");
      if (method) {
        const { buckets, limits } = allocateBudget(method, 10_000_003);
        for (const group of groups) {
          const sum = group.categories.reduce(
            (s, c) => s + (limits[c] ?? 0),
            0,
          );
          const expected = group.bucketIndexes.reduce(
            (s, i) => s + buckets[i].amount,
            0,
          );
          expect(sum).toBe(expected);
        }
      }
    });
  }

  it("50/30/20 xếp học tập vào thiết yếu và trả nợ cùng tiết kiệm", () => {
    const groups = budgetFieldGroups("50-30-20");
    expect(groups[0].categories).toContain("Học tập");
    expect(groups[2].categories).toContain("Thanh toán nợ / Trả sau");
    expect(groups[3].categories).toEqual(["Khác"]);
  });

  it("6 chiếc lọ tách Giáo dục và giữ cả hai màu cho ô tích lũy", () => {
    const groups = budgetFieldGroups("jars");
    expect(groups.find((g) => g.label === "Giáo dục")?.categories).toEqual([
      "Học tập",
    ]);
    expect(
      groups.find((g) => g.categories.includes("Tiết kiệm & Đầu tư"))
        ?.bucketIndexes,
    ).toEqual([1, 4]);
    expect(groups.at(-1)?.categories).toEqual(["Thanh toán nợ / Trả sau"]);
  });
});
