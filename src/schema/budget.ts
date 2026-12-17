import { z } from "zod";
import {
  categorySchema,
  monthSchema,
  nonNegativeAmountSchema,
} from "./common.ts";

export const budgetSchema = z.object({
  month: monthSchema,
  total: nonNegativeAmountSchema,
  categoryLimits: z.partialRecord(categorySchema, nonNegativeAmountSchema),
});
export type Budget = z.infer<typeof budgetSchema>;
