import { z } from "zod";
import { categorySchema } from "./common.ts";

// Object JSON đã parse từ text Gemini/Groq trả về (chưa gồm envelope của API).
// category bắt buộc và đúng 11 nhóm cấp 2: sai hoặc thiếu thì parse fail để
// service chuyển sang Groq/rule theo Plan §5, không tự map sang "Khác"
// (xếp "Khác" là bước cuối của service). isFixed là gợi ý từ AI, thiếu thì
// mặc định false. Khóa lạ ngoài 2 khóa này bị zod bỏ qua khi parse.
export const aiClassificationSchema = z.object({
  category: categorySchema,
  isFixed: z.boolean().default(false),
});
export type AiClassification = z.infer<typeof aiClassificationSchema>;
