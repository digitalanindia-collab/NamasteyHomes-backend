import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  description: z.string().trim().max(1000, "Description is too long").nullish(),
  display_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});
