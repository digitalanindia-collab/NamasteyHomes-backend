import pool from "../config/db.js";

// GET PUBLISHED PROPERTIES FOR THE PUBLIC WEBSITE
export async function listPublishedProperties({
  featured,
  categorySlug,
  sort,
  page,
  limit,
}) {
  const offset = (page - 1) * limit;

  // The order is chosen from this fixed list, never from user text
  let orderBy = "p.created_at DESC, p.id DESC";

  if (sort === "popular") {
    orderBy = "p.is_featured DESC, p.created_at DESC";
  }
  if (sort === "price_low") {
    orderBy = `COALESCE(p.discount_price, p.base_price) IS NULL,
               COALESCE(p.discount_price, p.base_price) ASC`;
  }
  if (sort === "price_high") {
    orderBy = `COALESCE(p.discount_price, p.base_price) IS NULL,
               COALESCE(p.discount_price, p.base_price) DESC`;
  }

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM properties p
     JOIN categories c ON c.id = p.category_id
     WHERE p.status = 'published'
     AND c.is_active = 1
     AND (? = 0 OR p.is_featured = 1)
     AND (? = '' OR c.slug = ?)`,
    [featured, categorySlug, categorySlug],
  );

  const [properties] = await pool.query(
    `SELECT p.id, p.name, p.slug, p.property_type, p.short_description,
            p.city, p.state, p.total_rooms, p.max_guests,
            p.base_price, p.discount_price, p.is_featured,
            c.name AS category_name, c.slug AS category_slug,
            (SELECT i.image_url
             FROM property_images i
             WHERE i.property_id = p.id
             ORDER BY i.is_primary DESC, i.display_order ASC
             LIMIT 1) AS image_url

     FROM properties p
     JOIN categories c ON c.id = p.category_id

     WHERE p.status = 'published'
     AND c.is_active = 1
     AND (? = 0 OR p.is_featured = 1)
     AND (? = '' OR c.slug = ?)

     ORDER BY ${orderBy}

     LIMIT ? OFFSET ?`,
    [featured, categorySlug, categorySlug, limit, offset],
  );

  return {
    properties: properties,
    total: Number(countRows[0].total),
  };
}
