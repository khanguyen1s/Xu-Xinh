import { z } from "zod";
import { CATEGORIES } from "../utils/db.ts";

// Giá trị dùng chung cho các schema, đồng bộ với db.ts

export const categorySchema = z.enum(CATEGORIES);
export const categoryGroupSchema = z.enum([
  "Thiết yếu",
  "Học tập",
  "Linh hoạt",
  "Nợ & Tích lũy",
]);
export const expenseSourceSchema = z.enum(["ai", "rule", "user"]);

// Ngày/tháng theo Plan §5. z.iso.date() tự chặn ngày không tồn tại (vd 2026-02-31)
export const dateSchema = z.iso.date({
  error: "Ngày phải có dạng YYYY-MM-DD",
});
export const monthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Tháng phải có dạng YYYY-MM");

// Tiền chỉ dùng số nguyên đồng
export const positiveAmountSchema = z
  .number()
  .int("Số tiền phải là số nguyên (đơn vị đồng)")
  .positive("Số tiền phải lớn hơn 0");
export const nonNegativeAmountSchema = z
  .number()
  .int("Số tiền phải là số nguyên (đơn vị đồng)")
  .nonnegative("Số tiền không được âm");

export const descriptionSchema = z
  .string()
  .trim()
  .min(1, "Chưa nhập mô tả khoản chi");
