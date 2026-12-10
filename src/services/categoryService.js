import fs from "node:fs";
import pool from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { slugify } from "../utils/slugify.js";

// Create slug
function makeSlug(name) {
  const slug = slugify(name);

  if (!slug) {
    throw new AppError("Invalid category name", 400);
  }

  return slug;
}

// Check duplicate category name
function checkError(error) {
  if (error.code === "ER_DUP_ENTRY") {
    throw new AppError("Category already exists", 409);
  }

  throw error;
}

// 1. GET ALL CATEGORIES WITH SEARCH AND PAGINATION
export async function listCategories({ search, status, page, limit }) {
  // If search is empty, get all category names
  const searchValue = "%" + search + "%";

  // If no valid status is selected, show all categories
  if (status !== "active" && status !== "inactive") {
    status = "all";
  }

  // Calculate how many rows to skip
  const offset = (page - 1) * limit;

  // Count total matching categories
  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM categories c
     WHERE c.name LIKE ?
     AND (
       ? = 'all'
       OR (? = 'active' AND c.is_active = 1)
       OR (? = 'inactive' AND c.is_active = 0)
     )`,
    [searchValue, status, status, status],
  );

  // Get categories with property count
  const [categories] = await pool.query(
    `SELECT c.*,
      (SELECT COUNT(*)
       FROM properties p
       WHERE p.category_id = c.id) AS property_count

     FROM categories c

     WHERE c.name LIKE ?
     AND (
       ? = 'all'
       OR (? = 'active' AND c.is_active = 1)
       OR (? = 'inactive' AND c.is_active = 0)
     )

     ORDER BY c.display_order ASC, c.id ASC

     LIMIT ? OFFSET ?`,
    [searchValue, status, status, status, limit, offset],
  );

  return {
    categories: categories,
    total: Number(countRows[0].total),
  };
}

// 2. GET ONE CATEGORY
export async function getCategoryById(id) {
  const [rows] = await pool.query("SELECT * FROM categories WHERE id = ?", [
    id,
  ]);

  if (rows.length === 0) {
    throw new AppError("Category not found", 404);
  }

  return rows[0];
}

// 3. CREATE CATEGORY
export async function createCategory(data) {
  const slug = makeSlug(data.name);

  try {
    const [result] = await pool.query(
      `INSERT INTO categories
       (name, slug, description, display_order, is_active)
       VALUES (?, ?, ?, ?, ?)`,
      [
        data.name,
        slug,
        data.description || null,
        data.display_order,
        data.is_active ? 1 : 0,
      ],
    );

    return await getCategoryById(result.insertId);
  } catch (error) {
    checkError(error);
  }
}

// 4. UPDATE CATEGORY
export async function updateCategory(id, data) {
  // Check if category exists
  await getCategoryById(id);

  const slug = makeSlug(data.name);

  try {
    await pool.query(
      `UPDATE categories
       SET name = ?,
           slug = ?,
           description = ?,
           display_order = ?,
           is_active = ?
       WHERE id = ?`,
      [
        data.name,
        slug,
        data.description || null,
        data.display_order,
        data.is_active ? 1 : 0,
        id,
      ],
    );

    return await getCategoryById(id);
  } catch (error) {
    checkError(error);
  }
}

// 5. DELETE CATEGORY
export async function deleteCategory(id) {
  const category = await getCategoryById(id);

  const [rows] = await pool.query(
    "SELECT COUNT(*) AS total FROM properties WHERE category_id = ?",
    [id]
  );

  const count = Number(rows[0].total);

  if (count > 0) {
    throw new AppError(
      `This category has ${count} properties. Move or delete them first.`,
      409
    );
  }

  await pool.query("DELETE FROM categories WHERE id = ?", [id]);

  // Remove the image file too
  if (category.image_url) {
    fs.unlink("." + category.image_url, () => {});
  }
}

// 6. GET ACTIVE CATEGORIES FOR PUBLIC WEBSITE
export async function listActiveCategories() {
  const [rows] = await pool.query(
    `SELECT id, name, slug, description, image_url
     FROM categories
     WHERE is_active = 1
     ORDER BY display_order ASC, id ASC`,
  );

  return rows;
}

// 7. SAVE CATEGORY IMAGE
export async function updateCategoryImage(id, imageUrl) {
  const category = await getCategoryById(id);

  await pool.query("UPDATE categories SET image_url = ? WHERE id = ?", [
    imageUrl,
    id,
  ]);

  // Remove the old image file
  if (category.image_url) {
    fs.unlink("." + category.image_url, () => {});
  }

  return await getCategoryById(id);
}
