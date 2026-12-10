import pool from "../config/db.js";
import { AppError } from "../utils/AppError.js";

// Some databases give settings back as text, so turn it into an object
function readSettings(section) {
  if (typeof section.settings === "string") {
    section.settings = JSON.parse(section.settings);
  }

  return section;
}

// 1. GET ALL SECTIONS
export async function listSections() {
  const [rows] = await pool.query(
    "SELECT * FROM homepage_sections ORDER BY display_order ASC, id ASC",
  );

  return rows.map(readSettings);
}

// 2. GET ONE SECTION
export async function getSectionById(id) {
  const [rows] = await pool.query(
    "SELECT * FROM homepage_sections WHERE id = ?",
    [id],
  );

  if (rows.length === 0) {
    throw new AppError("Section not found", 404);
  }

  return readSettings(rows[0]);
}

// 3. UPDATE SECTION
export async function updateSection(id, data) {
  await getSectionById(id);

  await pool.query(
    `UPDATE homepage_sections
     SET title = ?,
         subtitle = ?,
         item_limit = ?,
         is_active = ?,
         settings = ?
     WHERE id = ?`,
    [
      data.title,
      data.subtitle || null,
      data.item_limit ?? null,
      data.is_active ? 1 : 0,
      data.settings ? JSON.stringify(data.settings) : null,
      id,
    ],
  );

  return await getSectionById(id);
}

// 4. CHANGE ORDER
export async function reorderSections(sectionIds) {
  const sections = await listSections();

  const hasNoDuplicates = new Set(sectionIds).size === sectionIds.length;
  const sameCount = sections.length === sectionIds.length;
  const allBelong = sectionIds.every((id) =>
    sections.some((section) => section.id === id),
  );

  if (!hasNoDuplicates || !sameCount || !allBelong) {
    throw new AppError("The section list does not match", 400);
  }

  for (let i = 0; i < sectionIds.length; i++) {
    await pool.query(
      "UPDATE homepage_sections SET display_order = ? WHERE id = ?",
      [i + 1, sectionIds[i]],
    );
  }

  return await listSections();
}

// 5. GET ACTIVE SECTIONS FOR THE PUBLIC WEBSITE
export async function listActiveSections() {

  const [rows] = await pool.query(
    `SELECT section_key, title, subtitle, item_limit, settings
     FROM homepage_sections
     WHERE is_active = 1
     ORDER BY display_order ASC, id ASC`
  );

  return rows.map(readSettings);
}