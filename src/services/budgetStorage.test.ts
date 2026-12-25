import { afterEach, describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import { db, type Budget, type Expense } from "../utils/db.ts";
import {
  deleteBudget,
  getBudget,
  getBudgetWithExpenses,
  listFixedExpenses,
  saveBudget,
  selectFixedExpenses,
} from "./budgetStorage.ts";
import * as expenseStorage from "./expenseStorage.ts";

const VALID_BUDGET: Budget = {
  month: "2026-12",
  total: 3_000_000,
  categoryLimits: { "Nhà ở & Tiện ích": 1_300_000 },
};

const INVALID_MONTHS = ["2026-13", "12/2026"];

const MONTH_PATTERN = /Tháng phải có dạng YYYY-MM/;
const NEGATIVE_PATTERN = /Số tiền không được âm/;

describe("saveBudget — validate trước khi ghi DB", () => {
  it.each([-1, -45_000])(
    "tổng âm (%i) -> ZodError Số tiền không được âm",
    async (total) => {
      const budget: Budget = { ...VALID_BUDGET, total };

      await expect(saveBudget(budget)).rejects.toBeInstanceOf(ZodError);
      await expect(saveBudget(budget)).rejects.toThrow(NEGATIVE_PATTERN);
    },
  );

  it.each(["Nhà ở & Tiện ích", "Ăn uống & Nhu yếu phẩm"] as const)(
    "hạn mức nhóm %s âm -> ZodError Số tiền không được âm",
    async (category) => {
      const budget: Budget = {
        ...VALID_BUDGET,
        categoryLimits: { [category]: -1 },
      };

      await expect(saveBudget(budget)).rejects.toBeInstanceOf(ZodError);
      await expect(saveBudget(budget)).rejects.toThrow(NEGATIVE_PATTERN);
    },
  );

  it.each(INVALID_MONTHS)(
    "tháng sai dạng (%j) -> ZodError Tháng phải có dạng YYYY-MM",
    async (month) => {
      const budget: Budget = { ...VALID_BUDGET, month };

      await expect(saveBudget(budget)).rejects.toBeInstanceOf(ZodError);
      await expect(saveBudget(budget)).rejects.toThrow(MONTH_PATTERN);
    },
  );
});

describe("getBudget — validate tháng trước khi đọc DB", () => {
  it.each(INVALID_MONTHS)(
    "tháng sai dạng (%j) -> ZodError Tháng phải có dạng YYYY-MM",
    async (month) => {
      await expect(getBudget(month)).rejects.toBeInstanceOf(ZodError);
      await expect(getBudget(month)).rejects.toThrow(MONTH_PATTERN);
    },
  );
});

describe("deleteBudget — validate tháng trước khi xoá DB", () => {
  it.each(INVALID_MONTHS)(
    "tháng sai dạng (%j) -> ZodError Tháng phải có dạng YYYY-MM",
    async (month) => {
      await expect(deleteBudget(month)).rejects.toBeInstanceOf(ZodError);
      await expect(deleteBudget(month)).rejects.toThrow(MONTH_PATTERN);
    },
  );
});

describe("Khoản chi theo ngân sách tháng", () => {
  const fixed: Expense = {
    id: 1,
    description: "Tiền trọ",
    category: "Nhà ở & Tiện ích",
    amount: 1_500_000,
    date: "2026-12-01",
    isFixed: true,
    source: "user",
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("không đọc khoản chi khi tháng chưa có ngân sách", async () => {
    vi.spyOn(db.budgets, "get").mockResolvedValue(undefined);
    const list = vi.spyOn(expenseStorage, "listExpenses");
    await expect(getBudgetWithExpenses("2026-12")).resolves.toEqual({
      budget: null,
      expenses: [],
    });
    expect(list).not.toHaveBeenCalled();
  });

  it("đọc khoản chi cho gợi ý Gemini ngay cả khi chưa đặt ngân sách", async () => {
    vi.spyOn(db.budgets, "get").mockResolvedValue(undefined);
    const list = vi
      .spyOn(expenseStorage, "listExpenses")
      .mockResolvedValue([fixed]);
    await expect(
      getBudgetWithExpenses("2026-12", { includeWithoutBudget: true }),
    ).resolves.toEqual({
      budget: null,
      expenses: [fixed],
    });
    expect(list).toHaveBeenCalledExactlyOnceWith("2026-12");
  });

  it("chỉ đọc một lần đúng tháng khi đã có ngân sách", async () => {
    vi.spyOn(db.budgets, "get").mockResolvedValue(VALID_BUDGET);
    const list = vi
      .spyOn(expenseStorage, "listExpenses")
      .mockResolvedValue([fixed]);
    const data = await getBudgetWithExpenses("2026-12");
    expect(data).toEqual({ budget: VALID_BUDGET, expenses: [fixed] });
    expect(selectFixedExpenses(data.expenses)).toEqual([fixed]);
    expect(list).toHaveBeenCalledExactlyOnceWith("2026-12");
  });

  it("lọc khoản cố định theo tiền giảm dần, cùng tiền theo id tăng dần", () => {
    const expenses: Expense[] = [
      { ...fixed, id: 7, isFixed: false },
      { ...fixed, id: 6, category: "Tiết kiệm & Đầu tư" },
      { ...fixed, id: 5, category: "Thanh toán nợ / Trả sau" },
      { ...fixed, id: 4, date: "2026-12-31" },
      { ...fixed, id: 3, amount: 2_000_000 },
      { ...fixed, id: 2, amount: 50_000 },
      fixed,
    ];
    expect(selectFixedExpenses(expenses).map((item) => item.id)).toEqual([
      3, 1, 4, 2,
    ]);
    expect(expenses.map((item) => item.id)).toEqual([7, 6, 5, 4, 3, 2, 1]);
  });

  it("vẫn kiểm tra tháng trước khi truy vấn khoản cố định", async () => {
    const list = vi.spyOn(expenseStorage, "listExpenses");
    await expect(listFixedExpenses("2026-13")).rejects.toThrow(MONTH_PATTERN);
    expect(list).not.toHaveBeenCalled();
  });
});
