import { z } from "zod";
import {
  categorySchema,
  monthSchema,
  nonNegativeAmountSchema,
} from "./common.ts";

export const budgetSchema = z.object({
  month: monthSchema,
  method: z.enum(["50-30-20", "jars"]).optional(),
  total: nonNegativeAmountSchema,
  categoryLimits: z.partialRecord(categorySchema, nonNegativeAmountSchema),
});
export type Budget = z.infer<typeof budgetSchema>;
