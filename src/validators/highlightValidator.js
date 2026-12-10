import { z } from "zod";

export const highlightSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  icon: z.string().trim().max(50, "Icon name is too long").nullish(),
  is_active: z.boolean().default(true),
});
