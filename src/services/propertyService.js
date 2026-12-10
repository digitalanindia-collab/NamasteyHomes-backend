import fs from "node:fs";
import pool from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { slugify } from "../utils/slugify.js";

// 1. GET ALL PROPERTIES WITH SEARCH, FILTERS AND PAGINATION
export async function listProperties({
  search,
  status,
  categoryId,
  page,
  limit,
}) {
  const searchValue = "%" + search + "%";

  if (status !== "published" && status !== "inactive") {
    status = "all";
  }

  const offset = (page - 1) * limit;

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM properties p
     WHERE (p.name LIKE ? OR p.city LIKE ?)
     AND (? = 'all' OR p.status = ?)
     AND (? = 0 OR p.category_id = ?)`,
    [searchValue, searchValue, status, status, categoryId, categoryId],
  );

  const [properties] = await pool.query(
    `SELECT p.id, p.name, p.slug, p.city, p.state, p.total_rooms,
            p.max_guests, p.base_price, p.status, p.is_featured, p.created_at,
            c.name AS category_name,
            (SELECT i.image_url
             FROM property_images i
             WHERE i.property_id = p.id
             ORDER BY i.is_primary DESC, i.display_order ASC
             LIMIT 1) AS image_url

     FROM properties p
     JOIN categories c ON c.id = p.category_id

     WHERE (p.name LIKE ? OR p.city LIKE ?)
     AND (? = 'all' OR p.status = ?)
     AND (? = 0 OR p.category_id = ?)

     ORDER BY p.created_at DESC, p.id DESC

     LIMIT ? OFFSET ?`,
    [
      searchValue,
      searchValue,
      status,
      status,
      categoryId,
      categoryId,
      limit,
      offset,
    ],
  );

  return {
    properties: properties,
    total: Number(countRows[0].total),
  };
}

// 2. GET ONE PROPERTY (with its amenity and highlight ids)
export async function getPropertyById(id) {
  const [rows] = await pool.query(
    `SELECT p.*, c.name AS category_name
     FROM properties p
     JOIN categories c ON c.id = p.category_id
     WHERE p.id = ?`,
    [id],
  );

  if (rows.length === 0) {
    throw new AppError("Property not found", 404);
  }

  const property = rows[0];

  // Some databases give this back as text, so turn it into a list
  if (typeof property.pricing_fields === "string") {
    property.pricing_fields = JSON.parse(property.pricing_fields);
  }

  const [amenityRows] = await pool.query(
    "SELECT amenity_id FROM property_amenities WHERE property_id = ?",
    [id],
  );
  property.amenity_ids = amenityRows.map((row) => row.amenity_id);

  const [highlightRows] = await pool.query(
    "SELECT highlight_id FROM property_highlights WHERE property_id = ?",
    [id],
  );
  property.highlight_ids = highlightRows.map((row) => row.highlight_id);

  return property;
}

// Save the amenities and highlights of a property (replaces the old ones)
async function saveLinks(propertyId, amenityIds, highlightIds) {
  // Remove repeated ids
  const amenities = [...new Set(amenityIds)];
  const highlights = [...new Set(highlightIds)];

  // Check that every id exists
  if (amenities.length > 0) {
    const [rows] = await pool.query(
      "SELECT id FROM amenities WHERE id IN (?)",
      [amenities],
    );

    if (rows.length !== amenities.length) {
      throw new AppError("One or more amenities were not found", 400);
    }
  }

  if (highlights.length > 0) {
    const [rows] = await pool.query(
      "SELECT id FROM highlights WHERE id IN (?)",
      [highlights],
    );

    if (rows.length !== highlights.length) {
      throw new AppError("One or more highlights were not found", 400);
    }
  }

  // Delete the old links, then add the new ones
  await pool.query("DELETE FROM property_amenities WHERE property_id = ?", [
    propertyId,
  ]);

  if (amenities.length > 0) {
    const values = amenities.map((id) => [propertyId, id]);

    await pool.query(
      "INSERT INTO property_amenities (property_id, amenity_id) VALUES ?",
      [values],
    );
  }

  await pool.query("DELETE FROM property_highlights WHERE property_id = ?", [
    propertyId,
  ]);

  if (highlights.length > 0) {
    const values = highlights.map((id) => [propertyId, id]);

    await pool.query(
      "INSERT INTO property_highlights (property_id, highlight_id) VALUES ?",
      [values],
    );
  }
}

// 3. CREATE PROPERTY
export async function createProperty(data) {
  // Check that the category exists
  const [categoryRows] = await pool.query(
    "SELECT id FROM categories WHERE id = ?",
    [data.category_id],
  );

  if (categoryRows.length === 0) {
    throw new AppError("Category not found", 400);
  }

  // Make a slug. If it is already used, add -2, -3 and so on
  const baseSlug = slugify(data.name);

  if (!baseSlug) {
    throw new AppError("Invalid property name", 400);
  }

  let slug = baseSlug;
  let number = 1;

  while (true) {
    const [slugRows] = await pool.query(
      "SELECT id FROM properties WHERE slug = ?",
      [slug],
    );

    if (slugRows.length === 0) {
      break;
    }

    number = number + 1;
    slug = baseSlug + "-" + number;
  }

  // Build the object to save. Each key is a column name.
  const property = { ...data, slug: slug };

  // These two are not columns of the properties table
  delete property.amenity_ids;
  delete property.highlight_ids;

  if (data.pricing_fields) {
    property.pricing_fields = JSON.stringify(data.pricing_fields);
  }

  const [result] = await pool.query("INSERT INTO properties SET ?", [property]);
  const id = result.insertId;

  try {
    await saveLinks(id, data.amenity_ids, data.highlight_ids);
  } catch (error) {
    // If the links are wrong, do not keep a half-saved property
    await pool.query("DELETE FROM properties WHERE id = ?", [id]);
    throw error;
  }

  return await getPropertyById(id);
}

// 4. UPDATE PROPERTY
export async function updateProperty(id, data) {
  // Check that the property exists
  await getPropertyById(id);

  // Check that the category exists
  const [categoryRows] = await pool.query(
    "SELECT id FROM categories WHERE id = ?",
    [data.category_id],
  );

  if (categoryRows.length === 0) {
    throw new AppError("Category not found", 400);
  }

  // Save the links first, so a wrong id stops everything before any change
  await saveLinks(id, data.amenity_ids, data.highlight_ids);

  // The slug is not changed, so old links keep working
  const property = { ...data };

  delete property.amenity_ids;
  delete property.highlight_ids;

  if (data.pricing_fields) {
    property.pricing_fields = JSON.stringify(data.pricing_fields);
  }

  await pool.query("UPDATE properties SET ? WHERE id = ?", [property, id]);

  return await getPropertyById(id);
}

// 5. CHANGE ONLY THE STATUS
export async function updatePropertyStatus(id, status) {
  await getPropertyById(id);

  await pool.query("UPDATE properties SET status = ? WHERE id = ?", [
    status,
    id,
  ]);

  return await getPropertyById(id);
}

// 6. DELETE PROPERTY
export async function deleteProperty(id) {
  await getPropertyById(id);

  // Remember the image files before the database rows disappear
  const [images] = await pool.query(
    "SELECT image_url FROM property_images WHERE property_id = ?",
    [id],
  );

  // Images, amenity links, highlight links and collection links are removed
  // automatically. Old enquiries are kept (they keep the property name).
  await pool.query("DELETE FROM properties WHERE id = ?", [id]);

  images.forEach((image) => fs.unlink("." + image.image_url, () => {}));
}
