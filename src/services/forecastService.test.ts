import { describe, expect, it } from "vitest";
import { CATEGORIES, type Category } from "../utils/db.ts";
import {
  EXCLUDED_FROM_TOTALS,
  daysInMonth,
  forecastMonth,
  isCountedInTotals,
  monthOf,
  sumByCategory,
  totalSpending,
  type ExpenseLike,
} from "./forecastService.ts";

// Ngày cố định cho mọi phép dự báo: 19/12/2026.
const TODAY = new Date(2026, 11, 19);

function makeExpense(
  amount: number,
  date: string,
  category: Category = "Ăn uống & Nhu yếu phẩm",
  isFixed = false,
): ExpenseLike {
  return { amount, date, category, isFixed };
}

describe("monthOf", () => {
  it.each([
    { date: "2026-12-19", expected: "2026-12" },
    { date: "2024-02-29", expected: "2024-02" },
    { date: "2026-01-01T00:00:00Z", expected: "2026-01" },
    { date: "2026-12", expected: "2026-12" },
  ])("$date -> $expected", ({ date, expected }) => {
    expect(monthOf(date)).toBe(expected);
  });

  it.each(["", "19-12-2026", "2026-13-01", "2026-00-01"])(
    "ngày sai dạng (%j) -> ném lỗi",
    (date) => {
      expect(() => monthOf(date)).toThrow("Ngày không hợp lệ");
    },
  );
});

describe("daysInMonth", () => {
  it.each([
    { month: "2026-01", expected: 31 },
    { month: "2026-02", expected: 28 },
    { month: "2024-02", expected: 29 },
    { month: "2026-04", expected: 30 },
    { month: "2026-12", expected: 31 },
    { month: "2100-02", expected: 28 },
    { month: "2000-02", expected: 29 },
  ])("$month -> $expected ngày", ({ month, expected }) => {
    expect(daysInMonth(month)).toBe(expected);
  });

  it("tháng sai dạng -> ném lỗi", () => {
    expect(() => daysInMonth("2026-13")).toThrow("Tháng không hợp lệ");
  });
});

describe("nhóm bị loại khỏi tổng chi và dự báo", () => {
  it("đúng hai nhóm Nợ & Tích lũy bị loại", () => {
    expect([...EXCLUDED_FROM_TOTALS].sort()).toEqual(
      ["Thanh toán nợ / Trả sau", "Tiết kiệm & Đầu tư"].sort(),
    );
  });

  it.each([
    { category: "Nhà ở & Tiện ích", counted: true },
    { category: "Ăn uống & Nhu yếu phẩm", counted: true },
    { category: "Di chuyển", counted: true },
    { category: "Sức khỏe", counted: true },
    { category: "Học tập", counted: true },
    { category: "Giải trí & Giao lưu", counted: true },
    { category: "Gói đăng ký & Dịch vụ số", counted: true },
    { category: "Mua sắm & Phát sinh", counted: true },
    { category: "Khác", counted: true },
    { category: "Thanh toán nợ / Trả sau", counted: false },
    { category: "Tiết kiệm & Đầu tư", counted: false },
  ] satisfies Array<{ category: Category; counted: boolean }>)(
    "$category -> được tính vào tổng: $counted",
    ({ category, counted }) => {
      expect(isCountedInTotals(category)).toBe(counted);
    },
  );
});

describe("sumByCategory", () => {
  it("không có khoản chi -> đủ 11 nhóm, tất cả bằng 0", () => {
    const sums = sumByCategory([], "2026-12");
    expect(Object.keys(sums).sort()).toEqual([...CATEGORIES].sort());
    for (const category of CATEGORIES) {
      expect(sums[category]).toBe(0);
    }
  });

  it("chỉ cộng khoản đúng tháng và đúng nhóm được tính", () => {
    const expenses: ExpenseLike[] = [
      makeExpense(100_000, "2026-12-02"),
      makeExpense(50_000, "2026-12-20"),
      makeExpense(30_000, "2026-12-05", "Di chuyển"),
      // Tháng trước / tháng sau -> bỏ qua
      makeExpense(999_000, "2026-11-30"),
      makeExpense(777_000, "2027-01-01"),
      // Hai nhóm bị loại -> bỏ qua dù đúng tháng
      makeExpense(5_000_000, "2026-12-01", "Tiết kiệm & Đầu tư", true),
      makeExpense(3_000_000, "2026-12-03", "Thanh toán nợ / Trả sau"),
    ];

    const sums = sumByCategory(expenses, "2026-12");

    expect(sums["Ăn uống & Nhu yếu phẩm"]).toBe(150_000);
    expect(sums["Di chuyển"]).toBe(30_000);
    expect(sums["Tiết kiệm & Đầu tư"]).toBe(0);
    expect(sums["Thanh toán nợ / Trả sau"]).toBe(0);
    expect(sums["Nhà ở & Tiện ích"]).toBe(0);
  });

  it("totalSpending bằng tổng các giá trị của sumByCategory", () => {
    const expenses: ExpenseLike[] = [
      makeExpense(120_000, "2026-12-02"),
      makeExpense(80_000, "2026-12-03", "Giải trí & Giao lưu"),
      makeExpense(5_000_000, "2026-12-04", "Tiết kiệm & Đầu tư", true),
      makeExpense(500_000, "2026-11-30"),
    ];

    const sums = sumByCategory(expenses, "2026-12");
    const sumOfSums = Object.values(sums).reduce(
      (sum, amount) => sum + amount,
      0,
    );

    expect(totalSpending(expenses, "2026-12")).toBe(200_000);
    expect(totalSpending(expenses, "2026-12")).toBe(sumOfSums);
  });
});

describe("forecastMonth", () => {
  it("tháng hiện tại: dự báo = cố định + linh hoạt / ngày đã qua × ngày trong tháng", () => {
    const expenses: ExpenseLike[] = [
      makeExpense(2_000_000, "2026-12-01", "Nhà ở & Tiện ích", true),
      makeExpense(500_000, "2026-12-05", "Ăn uống & Nhu yếu phẩm"),
      makeExpense(450_000, "2026-12-12", "Giải trí & Giao lưu"),
      // Nhiễu từ tháng trước / tháng sau -> không ảnh hưởng
      makeExpense(700_000, "2026-11-30", "Nhà ở & Tiện ích", true),
      makeExpense(900_000, "2027-01-02", "Di chuyển"),
    ];

    // 2.000.000 + round(950.000 / 19 × 31) = 2.000.000 + 1.550.000
    expect(forecastMonth(expenses, "2026-12", TODAY)).toEqual({
      month: "2026-12",
      daysInMonth: 31,
      daysElapsed: 19,
      fixedTotal: 2_000_000,
      flexibleUsed: 950_000,
      forecastedTotal: 3_550_000,
    });
  });

  it.each([
    { label: "ngày đầu tháng", today: new Date(2026, 11, 1), daysElapsed: 1 },
    { label: "ngày 19", today: new Date(2026, 11, 19), daysElapsed: 19 },
    {
      label: "ngày cuối tháng",
      today: new Date(2026, 11, 31),
      daysElapsed: 31,
    },
  ])(
    "tháng hiện tại, $label -> daysElapsed = $daysElapsed",
    ({ today, daysElapsed }) => {
      const result = forecastMonth([], "2026-12", today);
      expect(result.daysElapsed).toBe(daysElapsed);
      expect(result.forecastedTotal).toBe(0);
    },
  );

  it("tháng đã qua: daysElapsed = cả tháng, dự báo = tổng chi thực tế", () => {
    const expenses: ExpenseLike[] = [
      makeExpense(2_000_000, "2026-11-01", "Nhà ở & Tiện ích", true),
      makeExpense(100_000, "2026-11-15"),
      makeExpense(400_000, "2026-12-02"),
    ];

    expect(forecastMonth(expenses, "2026-11", TODAY)).toEqual({
      month: "2026-11",
      daysInMonth: 30,
      daysElapsed: 30,
      fixedTotal: 2_000_000,
      flexibleUsed: 100_000,
      forecastedTotal: 2_100_000,
    });
  });

  it("tháng tương lai: daysElapsed = 0, dự báo = fixedTotal, không chia 0", () => {
    const expenses: ExpenseLike[] = [
      makeExpense(1_200_000, "2027-01-05", "Nhà ở & Tiện ích", true),
      makeExpense(300_000, "2027-01-10"),
    ];

    const result = forecastMonth(expenses, "2027-01", TODAY);

    expect(result).toEqual({
      month: "2027-01",
      daysInMonth: 31,
      daysElapsed: 0,
      fixedTotal: 1_200_000,
      flexibleUsed: 300_000,
      forecastedTotal: 1_200_000,
    });
    expect(Number.isNaN(result.forecastedTotal)).toBe(false);
  });

  it("tháng tương lai chưa có khoản nào -> tất cả bằng 0", () => {
    expect(forecastMonth([], "2027-06", TODAY)).toEqual({
      month: "2027-06",
      daysInMonth: 30,
      daysElapsed: 0,
      fixedTotal: 0,
      flexibleUsed: 0,
      forecastedTotal: 0,
    });
  });

  it("làm tròn dự báo tới đồng", () => {
    // 10.000 / 3 × 31 = 103.333,33... -> 103.333
    const expenses: ExpenseLike[] = [makeExpense(10_000, "2026-12-01")];
    const result = forecastMonth(expenses, "2026-12", new Date(2026, 11, 3));
    expect(result.forecastedTotal).toBe(103_333);
  });

  it("chỉ có khoản cố định -> dự báo = fixedTotal", () => {
    const expenses: ExpenseLike[] = [
      makeExpense(3_000_000, "2026-12-01", "Nhà ở & Tiện ích", true),
    ];
    const result = forecastMonth(expenses, "2026-12", TODAY);
    expect(result.flexibleUsed).toBe(0);
    expect(result.forecastedTotal).toBe(3_000_000);
  });

  it("loại Tiết kiệm & Đầu tư và Thanh toán nợ khỏi mọi con số", () => {
    const expenses: ExpenseLike[] = [
      makeExpense(5_000_000, "2026-12-01", "Tiết kiệm & Đầu tư", true),
      makeExpense(3_000_000, "2026-12-03", "Thanh toán nợ / Trả sau"),
    ];

    const result = forecastMonth(expenses, "2026-12", TODAY);

    expect(result.fixedTotal).toBe(0);
    expect(result.flexibleUsed).toBe(0);
    expect(result.forecastedTotal).toBe(0);
    expect(totalSpending(expenses, "2026-12")).toBe(0);
    expect(sumByCategory(expenses, "2026-12")["Tiết kiệm & Đầu tư"]).toBe(0);
    expect(sumByCategory(expenses, "2026-12")["Thanh toán nợ / Trả sau"]).toBe(
      0,
    );
  });
});
