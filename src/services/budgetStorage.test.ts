import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import type { Budget } from "../utils/db.ts";
import { deleteBudget, getBudget, saveBudget } from "./budgetStorage.ts";

// Node không có IndexedDB nên chỉ kiểm tra các ca validate-first: lỗi nhập
// liệu phải ném ZodError trước khi chạm Dexie. Các ca ghi DB thành công
// không chạy được ở đây.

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
