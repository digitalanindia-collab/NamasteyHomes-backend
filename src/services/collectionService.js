import pool from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { slugify } from "../utils/slugify.js";

// 1. GET ALL COLLECTIONS
export async function listCollections() {
  const [collections] = await pool.query(
    `SELECT c.*,
      (SELECT COUNT(*)
       FROM collection_properties cp
       WHERE cp.collection_id = c.id) AS property_count

     FROM collections c

     ORDER BY c.display_order ASC, c.id ASC`,
  );

  return collections;
}

// 2. GET ONE COLLECTION WITH ITS PROPERTIES
export async function getCollectionById(id) {
  const [rows] = await pool.query("SELECT * FROM collections WHERE id = ?", [
    id,
  ]);

  if (rows.length === 0) {
    throw new AppError("Collection not found", 404);
  }

  const collection = rows[0];

  const [properties] = await pool.query(
    `SELECT p.id, p.name, p.city, p.status, cp.display_order,
            (SELECT i.image_url
             FROM property_images i
             WHERE i.property_id = p.id
             ORDER BY i.is_primary DESC, i.display_order ASC
             LIMIT 1) AS image_url

     FROM collection_properties cp
     JOIN properties p ON p.id = cp.property_id

     WHERE cp.collection_id = ?

     ORDER BY cp.display_order ASC`,
    [id],
  );

  collection.properties = properties;

  return collection;
}

// 3. CREATE COLLECTION
export async function createCollection(data) {
  const baseSlug = slugify(data.title);

  if (!baseSlug) {
    throw new AppError("Invalid title", 400);
  }

  // If the slug is already used, add -2, -3 and so on
  let slug = baseSlug;
  let number = 1;

  while (true) {
    const [slugRows] = await pool.query(
      "SELECT id FROM collections WHERE slug = ?",
      [slug],
    );

    if (slugRows.length === 0) {
      break;
    }

    number = number + 1;
    slug = baseSlug + "-" + number;
  }

  // New collections go to the end of the list
  const [orderRows] = await pool.query(
    "SELECT COALESCE(MAX(display_order), 0) AS last_order FROM collections",
  );

  const collection = {
    title: data.title,
    slug: slug,
    description: data.description || null,
    max_items: data.max_items,
    is_active: data.is_active,
    display_order: Number(orderRows[0].last_order) + 1,
  };

  const [result] = await pool.query("INSERT INTO collections SET ?", [
    collection,
  ]);

  return await getCollectionById(result.insertId);
}

// 4. UPDATE COLLECTION
export async function updateCollection(id, data) {
  await getCollectionById(id);

  await pool.query(
    `UPDATE collections
     SET title = ?,
         description = ?,
         max_items = ?,
         is_active = ?
     WHERE id = ?`,
    [
      data.title,
      data.description || null,
      data.max_items,
      data.is_active ? 1 : 0,
      id,
    ],
  );

  return await getCollectionById(id);
}

// 5. DELETE COLLECTION
export async function deleteCollection(id) {
  await getCollectionById(id);

  // The links to its properties are removed automatically
  await pool.query("DELETE FROM collections WHERE id = ?", [id]);
}

// 6. CHANGE ORDER OF COLLECTIONS
export async function reorderCollections(collectionIds) {
  const collections = await listCollections();

  const hasNoDuplicates = new Set(collectionIds).size === collectionIds.length;
  const sameCount = collections.length === collectionIds.length;
  const allBelong = collectionIds.every((id) =>
    collections.some((collection) => collection.id === id),
  );

  if (!hasNoDuplicates || !sameCount || !allBelong) {
    throw new AppError("The collection list does not match", 400);
  }

  for (let i = 0; i < collectionIds.length; i++) {
    await pool.query("UPDATE collections SET display_order = ? WHERE id = ?", [
      i + 1,
      collectionIds[i],
    ]);
  }

  return await listCollections();
}

// 7. SET THE PROPERTIES OF A COLLECTION (replaces the old list, in this order)
export async function setCollectionProperties(id, propertyIds) {
  await getCollectionById(id);

  const ids = [...new Set(propertyIds)];

  if (ids.length > 0) {
    const [rows] = await pool.query(
      "SELECT id FROM properties WHERE id IN (?)",
      [ids],
    );

    if (rows.length !== ids.length) {
      throw new AppError("One or more properties were not found", 400);
    }
  }

  await pool.query(
    "DELETE FROM collection_properties WHERE collection_id = ?",
    [id],
  );

  if (ids.length > 0) {
    const values = ids.map((propertyId, index) => [id, propertyId, index + 1]);

    await pool.query(
      "INSERT INTO collection_properties (collection_id, property_id, display_order) VALUES ?",
      [values],
    );
  }

  return await getCollectionById(id);
}
