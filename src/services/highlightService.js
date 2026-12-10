import pool from "../config/db.js";
import { AppError } from "../utils/AppError.js";

// Check duplicate highlight name
function checkError(error) {
  if (error.code === "ER_DUP_ENTRY") {
    throw new AppError("Highlight already exists", 409);
  }

  throw error;
}

// 1. GET ALL HIGHLIGHTS WITH SEARCH AND PAGINATION
export async function listHighlights({ search, status, page, limit }) {
  const searchValue = "%" + search + "%";

  if (status !== "active" && status !== "inactive") {
    status = "all";
  }

  const offset = (page - 1) * limit;

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM highlights h
     WHERE h.name LIKE ?
     AND (
       ? = 'all'
       OR (? = 'active' AND h.is_active = 1)
       OR (? = 'inactive' AND h.is_active = 0)
     )`,
    [searchValue, status, status, status],
  );

  const [highlights] = await pool.query(
    `SELECT h.*,
      (SELECT COUNT(*)
       FROM property_highlights ph
       WHERE ph.highlight_id = h.id) AS usage_count

     FROM highlights h

     WHERE h.name LIKE ?
     AND (
       ? = 'all'
       OR (? = 'active' AND h.is_active = 1)
       OR (? = 'inactive' AND h.is_active = 0)
     )

     ORDER BY h.name ASC

     LIMIT ? OFFSET ?`,
    [searchValue, status, status, status, limit, offset],
  );

  return {
    highlights: highlights,
    total: Number(countRows[0].total),
  };
}

// 2. GET ONE HIGHLIGHT
export async function getHighlightById(id) {
  const [rows] = await pool.query("SELECT * FROM highlights WHERE id = ?", [
    id,
  ]);

  if (rows.length === 0) {
    throw new AppError("Highlight not found", 404);
  }

  return rows[0];
}

// 3. CREATE HIGHLIGHT
export async function createHighlight(data) {
  const highlight = { ...data, icon: data.icon || null };

  try {
    const [result] = await pool.query("INSERT INTO highlights SET ?", [
      highlight,
    ]);

    return await getHighlightById(result.insertId);
  } catch (error) {
    checkError(error);
  }
}

// 4. UPDATE HIGHLIGHT
export async function updateHighlight(id, data) {
  await getHighlightById(id);

  const highlight = { ...data, icon: data.icon || null };

  try {
    await pool.query("UPDATE highlights SET ? WHERE id = ?", [highlight, id]);

    return await getHighlightById(id);
  } catch (error) {
    checkError(error);
  }
}

// 5. DELETE HIGHLIGHT
export async function deleteHighlight(id) {
  await getHighlightById(id);

  // It is also removed from every property that used it
  await pool.query("DELETE FROM highlights WHERE id = ?", [id]);
}

// 6. GET ACTIVE HIGHLIGHTS FOR THE PUBLIC WEBSITE
export async function listActiveHighlights() {

  const [rows] = await pool.query(
    `SELECT h.id, h.name, h.icon,
      (SELECT COUNT(*)
       FROM property_highlights ph
       JOIN properties p ON p.id = ph.property_id
       JOIN categories c ON c.id = p.category_id
       WHERE ph.highlight_id = h.id
       AND p.status = 'published'
       AND c.is_active = 1) AS property_count

     FROM highlights h

     WHERE h.is_active = 1

     ORDER BY property_count DESC, h.name ASC`
  );

  return rows;
}