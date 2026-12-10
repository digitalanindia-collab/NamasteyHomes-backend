import pool from "../config/db.js";
import { AppError } from "../utils/AppError.js";

// Check duplicate amenity name
function checkError(error) {
  if (error.code === "ER_DUP_ENTRY") {
    throw new AppError("Amenity already exists", 409);
  }

  throw error;
}

// 1. GET ALL AMENITIES WITH SEARCH AND PAGINATION
export async function listAmenities({ search, status, page, limit }) {
  const searchValue = "%" + search + "%";

  if (status !== "active" && status !== "inactive") {
    status = "all";
  }

  const offset = (page - 1) * limit;

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM amenities a
     WHERE a.name LIKE ?
     AND (
       ? = 'all'
       OR (? = 'active' AND a.is_active = 1)
       OR (? = 'inactive' AND a.is_active = 0)
     )`,
    [searchValue, status, status, status],
  );

  const [amenities] = await pool.query(
    `SELECT a.*,
      (SELECT COUNT(*)
       FROM property_amenities pa
       WHERE pa.amenity_id = a.id) AS usage_count

     FROM amenities a

     WHERE a.name LIKE ?
     AND (
       ? = 'all'
       OR (? = 'active' AND a.is_active = 1)
       OR (? = 'inactive' AND a.is_active = 0)
     )

     ORDER BY a.name ASC

     LIMIT ? OFFSET ?`,
    [searchValue, status, status, status, limit, offset],
  );

  return {
    amenities: amenities,
    total: Number(countRows[0].total),
  };
}

// 2. GET ONE AMENITY
export async function getAmenityById(id) {
  const [rows] = await pool.query("SELECT * FROM amenities WHERE id = ?", [id]);

  if (rows.length === 0) {
    throw new AppError("Amenity not found", 404);
  }

  return rows[0];
}

// 3. CREATE AMENITY
export async function createAmenity(data) {
  const amenity = { ...data, icon: data.icon || null };

  try {
    const [result] = await pool.query("INSERT INTO amenities SET ?", [amenity]);

    return await getAmenityById(result.insertId);
  } catch (error) {
    checkError(error);
  }
}

// 4. UPDATE AMENITY
export async function updateAmenity(id, data) {
  await getAmenityById(id);

  const amenity = { ...data, icon: data.icon || null };

  try {
    await pool.query("UPDATE amenities SET ? WHERE id = ?", [amenity, id]);

    return await getAmenityById(id);
  } catch (error) {
    checkError(error);
  }
}

// 5. DELETE AMENITY
export async function deleteAmenity(id) {
  await getAmenityById(id);

  // It is also removed from every property that used it
  await pool.query("DELETE FROM amenities WHERE id = ?", [id]);
}
