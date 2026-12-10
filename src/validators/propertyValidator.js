import { z } from "zod";

const price = z.number().min(0, "Cannot be negative").nullish();
const time = /^([01]\d|2[0-3]):[0-5]\d$/;

export const propertySchema = z
  .object({
    category_id: z.number().int().min(1, "Choose a category"),
    name: z
      .string()
      .trim()
      .min(3, "Name must be at least 3 characters")
      .max(200),
    property_type: z.string().trim().min(2, "Enter the property type").max(100),
    short_description: z.string().trim().max(500).nullish(),
    full_description: z.string().trim().nullish(),

    address: z.string().trim().max(300).nullish(),
    city: z.string().trim().min(2, "Enter the city").max(100),
    state: z.string().trim().max(100).nullish(),
    country: z.string().trim().min(2).max(100).default("India"),
    pincode: z.string().trim().max(10).nullish(),
    latitude: z.number().min(-90).max(90).nullish(),
    longitude: z.number().min(-180).max(180).nullish(),

    total_rooms: z.number().int().min(1, "At least 1 room"),
    max_guests: z.number().int().min(1, "At least 1 guest"),
    max_guests_per_room: z.number().int().min(1).nullish(),
    min_stay_nights: z.number().int().min(1).default(1),
    max_stay_nights: z.number().int().min(1).nullish(),

    base_price: price,
    weekend_price: price,
    extra_guest_charge: price,
    extra_bed_charge: price,
    cleaning_charge: price,
    tax_percent: z.number().min(0).max(100).nullish(),
    discount_price: price,
    pricing_description: z.string().trim().nullish(),
    pricing_fields: z
      .array(
        z.enum([
          "base_price",
          "weekend_price",
          "extra_guest_charge",
          "extra_bed_charge",
          "cleaning_charge",
          "tax_percent",
          "discount_price",
        ]),
      )
      .nullish(),

    check_in_time: z.string().regex(time, "Use the format HH:MM").nullish(),
    check_out_time: z.string().regex(time, "Use the format HH:MM").nullish(),
    cancellation_policy: z.string().trim().nullish(),
    house_rules: z.string().trim().nullish(),

    contact_name: z.string().trim().max(100).nullish(),
    contact_phone: z.string().trim().max(20).nullish(),
    contact_email: z.string().trim().email("Enter a valid email").nullish(),

    is_featured: z.boolean().default(false),
    status: z.enum(["published", "inactive"]).default("inactive"),
    amenity_ids: z.array(z.number().int().min(1)).default([]),
    highlight_ids: z.array(z.number().int().min(1)).default([]),
  })
  .refine(
    (data) =>
      !data.max_stay_nights || data.max_stay_nights >= data.min_stay_nights,
    {
      message: "Maximum stay must be at least the minimum stay",
      path: ["max_stay_nights"],
    },
  );

export const propertyStatusSchema = z.object({
  status: z.enum(["published", "inactive"], {
    message: "Status must be published or inactive",
  }),
});