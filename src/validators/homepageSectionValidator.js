import { z } from "zod";

export const sectionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(200, "Title is too long"),
  subtitle: z.string().trim().max(500, "Subtitle is too long").nullish(),
  item_limit: z.number().int().min(1).max(24).nullish(),
  is_active: z.boolean().default(true),
  settings: z
    .object({
      image_url: z
        .string()
        .trim()
        .max(500)
        .regex(
          /^https?:\/\/[^\s'"()]+$/,
          "Enter a valid image link starting with https://",
        )
        .nullish(),
    })
    .nullish(),
});

export const sectionOrderSchema = z.object({
  section_ids: z
    .array(z.number().int().min(1))
    .min(1, "Send the list of section ids"),
});
