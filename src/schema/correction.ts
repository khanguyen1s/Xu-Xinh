import { z } from "zod";
import { categorySchema, descriptionSchema } from "./common.ts";

export const correctionSchema = z.object({
  // key luôn đưa về chữ thường như quy ước trong db.ts
  key: descriptionSchema.transform((value) => value.toLowerCase()),
  category: categorySchema,
});
export type Correction = z.infer<typeof correctionSchema>;
