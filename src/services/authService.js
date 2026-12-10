import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export async function loginAdmin(email, password) {
  const [rows] = await pool.query(
    `SELECT id, name, email, password_hash, role, is_active
     FROM admins
     WHERE email = ?
     LIMIT 1`,
    [email],
  );

  const admin = rows[0];

  // Check whether admin exists
  if (!admin) {
    return null;
  }

  // Verify password
  const passwordMatches = await bcrypt.compare(password, admin.password_hash);

  if (!passwordMatches || !admin.is_active) {
    return null;
  }

  // Update last login
  await pool.query(
    "UPDATE admins SET last_login_at = UTC_TIMESTAMP() WHERE id = ?",
    [admin.id],
  );

  // Generate JWT
  const token = jwt.sign(
    { id: admin.id, role: admin.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
  );

  return {
    token,
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  };
}
