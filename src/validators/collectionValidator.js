import { z } from "zod";

export const collectionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(150, "Title is too long"),
  description: z.string().trim().max(500, "Description is too long").nullish(),
  max_items: z.number().int().min(1).max(24).default(8),
  is_active: z.boolean().default(true),
});

export const collectionOrderSchema = z.object({
  collection_ids: z
    .array(z.number().int().min(1))
    .min(1, "Send the list of collection ids"),
});

export const collectionPropertiesSchema = z.object({
  property_ids: z
    .array(z.number().int().min(1))
    .max(50, "A collection can have at most 50 properties"),
});
