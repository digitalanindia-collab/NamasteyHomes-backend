import { z } from "zod";

export const imageCaptionSchema = z.object({
  caption: z.string().trim().max(255, "Caption is too long").nullish(),
});

export const imageOrderSchema = z.object({
  image_ids: z
    .array(z.number().int().min(1))
    .min(1, "Send the list of image ids"),
});
