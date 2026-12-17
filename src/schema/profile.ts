import { z } from "zod";

export const spendingTypeSchema = z.enum(["saving", "balanced", "relaxed"]);

export const profileSchema = z.object({
  id: z.literal("me"),
  answers: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
  type: spendingTypeSchema,
  updatedAt: z.iso.datetime(), // lưu bằng new Date().toISOString()
});
export type Profile = z.infer<typeof profileSchema>;
