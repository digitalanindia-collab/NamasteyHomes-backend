import fs from "node:fs";
import pool from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { getPropertyById } from "./propertyService.js";

// 1. LIST IMAGES OF A PROPERTY
export async function listImages(propertyId) {
  await getPropertyById(propertyId);

  const [rows] = await pool.query(
    `SELECT * FROM property_images
     WHERE property_id = ?
     ORDER BY display_order ASC, id ASC`,
    [propertyId],
  );

  return rows;
}

// 2. ADD IMAGES
export async function addImages(propertyId, files) {
  await getPropertyById(propertyId);

  const [statRows] = await pool.query(
    `SELECT COUNT(*) AS total,
            COALESCE(MAX(display_order), 0) AS last_order,
            COALESCE(SUM(is_primary), 0) AS primary_count
     FROM property_images
     WHERE property_id = ?`,
    [propertyId],
  );

  const total = Number(statRows[0].total);
  let order = Number(statRows[0].last_order);
  let hasPrimary = Number(statRows[0].primary_count) > 0;

  if (total + files.length > 30) {
    throw new AppError("A property can have at most 30 images", 400);
  }

  for (const file of files) {
    order = order + 1;

    // The very first image becomes the primary (cover) image
    const isPrimary = hasPrimary ? 0 : 1;
    hasPrimary = true;

    await pool.query(
      `INSERT INTO property_images (property_id, image_url, display_order, is_primary)
       VALUES (?, ?, ?, ?)`,
      [propertyId, "/uploads/properties/" + file.filename, order, isPrimary],
    );
  }

  return await listImages(propertyId);
}

// 3. DELETE AN IMAGE
export async function deleteImage(imageId) {
  const [rows] = await pool.query(
    "SELECT * FROM property_images WHERE id = ?",
    [imageId],
  );

  if (rows.length === 0) {
    throw new AppError("Image not found", 404);
  }

  const image = rows[0];

  await pool.query("DELETE FROM property_images WHERE id = ?", [imageId]);

  fs.unlink("." + image.image_url, () => {});

  // If the primary image was deleted, the first remaining image becomes primary
  if (image.is_primary === 1) {
    await pool.query(
      `UPDATE property_images
       SET is_primary = 1
       WHERE property_id = ?
       ORDER BY display_order ASC, id ASC
       LIMIT 1`,
      [image.property_id],
    );
  }

  return await listImages(image.property_id);
}

// Find one image, or give a 404 error
async function getImageById(imageId) {

  const [rows] = await pool.query(
    "SELECT * FROM property_images WHERE id = ?",
    [imageId]
  );

  if (rows.length === 0) {
    throw new AppError("Image not found", 404);
  }

  return rows[0];
}


// 4. CHANGE CAPTION
export async function updateCaption(imageId, caption) {

  const image = await getImageById(imageId);

  await pool.query("UPDATE property_images SET caption = ? WHERE id = ?", [
    caption || null,
    imageId
  ]);

  return await listImages(image.property_id);
}


// 5. SET PRIMARY (COVER) IMAGE
export async function setPrimaryImage(imageId) {

  const image = await getImageById(imageId);

  // In one query: the chosen image becomes 1, all other images of the property become 0
  await pool.query(
    "UPDATE property_images SET is_primary = (id = ?) WHERE property_id = ?",
    [imageId, image.property_id]
  );

  return await listImages(image.property_id);
}


// 6. CHANGE ORDER
export async function reorderImages(propertyId, imageIds) {

  const images = await listImages(propertyId);

  const hasNoDuplicates = new Set(imageIds).size === imageIds.length;
  const sameCount = images.length === imageIds.length;
  const allBelong = imageIds.every((id) => images.some((image) => image.id === id));

  if (!hasNoDuplicates || !sameCount || !allBelong) {
    throw new AppError("The image list does not match this property", 400);
  }

  // The first id gets order 1, the second gets 2, and so on
  for (let i = 0; i < imageIds.length; i++) {
    await pool.query("UPDATE property_images SET display_order = ? WHERE id = ?", [
      i + 1,
      imageIds[i]
    ]);
  }

  return await listImages(propertyId);
}