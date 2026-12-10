import pool from "./db.js";

try {
  const [rows] = await pool.query("SELECT NOW() AS now, DATABASE() AS db");
  console.log("✅ Database connected:", rows[0]);
} catch (error) {
  console.error("❌ Connection failed:", error.code, "-", error.message);
} finally {
  await pool.end();
}
