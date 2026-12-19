import { beforeEach, describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import type { Category } from "../utils/db.ts";
import type { ExpenseInput } from "../schema/expense.ts";

// Không chạy DB/AI thật trong Node: mock tầng phân loại để chứng minh các ca
// lỗi validate bị chặn trước khi gọi phân loại (và trước khi chạm Dexie).
const { classifyExpenseMock, recordCorrectionMock } = vi.hoisted(() => ({
  classifyExpenseMock: vi.fn(),
  recordCorrectionMock: vi.fn(),
}));

vi.mock("./classificationService.ts", () => ({
  classifyExpense: classifyExpenseMock,
  recordCorrection: recordCorrectionMock,
}));

import {
  addExpense,
  recategorizeExpense,
  updateExpenseFields,
} from "./expenseService.ts";

const VALID_INPUT: ExpenseInput = {
  description: "Cơm trưa căn tin",
  amount: 45_000,
  date: "2026-12-17",
  isFixed: false,
};

describe("addExpense — validate trước khi phân loại/ghi DB", () => {
  beforeEach(() => {
    classifyExpenseMock.mockReset();
    recordCorrectionMock.mockReset();
  });

  it.each(["", "   ", "\t\n"])(
    "mô tả rỗng (%j) -> ném lỗi Chưa nhập mô tả, không gọi phân loại",
    async (description) => {
      const promise = addExpense({ ...VALID_INPUT, description });

      await expect(promise).rejects.toBeInstanceOf(ZodError);
      await expect(addExpense({ ...VALID_INPUT, description })).rejects.toThrow(
        /Chưa nhập/,
      );
      expect(classifyExpenseMock).not.toHaveBeenCalled();
    },
  );

  it.each([
    { label: "bằng 0", amount: 0, pattern: /Số tiền phải lớn hơn 0/ },
    { label: "âm", amount: -45_000, pattern: /Số tiền phải lớn hơn 0/ },
    {
      label: "không nguyên",
      amount: 45_000.5,
      pattern: /Số tiền phải là số nguyên/,
    },
    {
      label: "chuỗi rỗng",
      amount: "",
      pattern: /Số tiền phải lớn hơn 0/,
    },
    {
      label: "chuỗi không phải số",
      amount: "45,000",
      pattern: /Số tiền/,
    },
  ])(
    "số tiền $label ($amount) -> ném lỗi Số tiền, không gọi phân loại",
    async ({ amount, pattern }) => {
      const input = {
        ...VALID_INPUT,
        amount,
      } as unknown as ExpenseInput;

      await expect(addExpense(input)).rejects.toBeInstanceOf(ZodError);
      await expect(addExpense(input)).rejects.toThrow(pattern);
      expect(classifyExpenseMock).not.toHaveBeenCalled();
    },
  );

  it.each(["17/12/2026", "2026-12-32", "2026-02-31", "2026-13-01", ""])(
    "ngày sai định dạng/không tồn tại (%j) -> ném lỗi Ngày, không gọi phân loại",
    async (date) => {
      const input = { ...VALID_INPUT, date };

      await expect(addExpense(input)).rejects.toBeInstanceOf(ZodError);
      await expect(addExpense(input)).rejects.toThrow(/Ngày/);
      expect(classifyExpenseMock).not.toHaveBeenCalled();
    },
  );
});

describe("updateExpenseFields — validate trước khi đọc DB", () => {
  beforeEach(() => {
    classifyExpenseMock.mockReset();
    recordCorrectionMock.mockReset();
  });

  it.each<{
    label: string;
    override: Partial<ExpenseInput>;
    pattern: RegExp;
  }>([
    {
      label: "mô tả rỗng",
      override: { description: "   " },
      pattern: /Chưa nhập/,
    },
    {
      label: "số tiền âm",
      override: { amount: -1 },
      pattern: /Số tiền/,
    },
    {
      label: "ngày sai",
      override: { date: "2026-02-31" },
      pattern: /Ngày/,
    },
  ])(
    "$label -> ném ZodError trước khi tra DB/phân loại",
    async ({ override, pattern }) => {
      const input: ExpenseInput = { ...VALID_INPUT, ...override };

      await expect(updateExpenseFields(1, input)).rejects.toBeInstanceOf(
        ZodError,
      );
      await expect(updateExpenseFields(1, input)).rejects.toThrow(pattern);
      expect(classifyExpenseMock).not.toHaveBeenCalled();
    },
  );
});

describe("recategorizeExpense — validate nhóm trước khi đọc DB", () => {
  beforeEach(() => {
    recordCorrectionMock.mockReset();
  });

  it.each(["Du lịch", "", "khác"])(
    "nhóm không hợp lệ (%j) -> ném ZodError (categorySchema), không tra DB",
    async (category) => {
      const promise = recategorizeExpense(1, category as Category);

      await expect(promise).rejects.toBeInstanceOf(ZodError);
      await expect(
        recategorizeExpense(1, category as Category),
      ).rejects.not.toThrow(/Không tìm thấy khoản chi/);
      expect(recordCorrectionMock).not.toHaveBeenCalled();
    },
  );
});
