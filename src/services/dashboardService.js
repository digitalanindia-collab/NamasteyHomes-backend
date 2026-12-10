import pool from "../config/db.js";

export async function getDashboardData() {
 
    // COALESCE RETURNS 0 INSTEAD OF NULL
  const [propertyRows] = await pool.query(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(status = 'published'), 0) AS published,
       COALESCE(SUM(status = 'inactive'), 0) AS inactive
     FROM properties`,
  );

  const [categoryRows] = await pool.query(
    "SELECT COUNT(*) AS total FROM categories",
  );

  const [enquiryRows] = await pool.query(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(status = 'new'), 0) AS new_count,
       COALESCE(SUM(status = 'confirmed'), 0) AS confirmed_count
     FROM enquiries`,
  );

  const [recentEnquiries] = await pool.query(
    `SELECT id, full_name, property_name, status, created_at
     FROM enquiries
     ORDER BY created_at DESC
     LIMIT 5`,
  );

  const [recentProperties] = await pool.query(
    `SELECT id, name, city, status, created_at
     FROM properties
     ORDER BY created_at DESC
     LIMIT 5`,
  );

  return {
    stats: {
      totalProperties: Number(propertyRows[0].total),
      publishedProperties: Number(propertyRows[0].published),
      inactiveProperties: Number(propertyRows[0].inactive),
      totalCategories: Number(categoryRows[0].total),
      totalEnquiries: Number(enquiryRows[0].total),
      newEnquiries: Number(enquiryRows[0].new_count),
      confirmedEnquiries: Number(enquiryRows[0].confirmed_count),
    },
    recentEnquiries,
    recentProperties,
  };
}
