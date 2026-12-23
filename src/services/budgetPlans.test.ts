import { describe, it, expect } from "vitest";
import { allocateBudget } from "./budgetPlans.ts";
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
