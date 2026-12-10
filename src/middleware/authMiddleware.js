import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { COOKIE_NAME } from "../config/cookie.js";

// Guard 1: only logged-in admins can pass
export async function protect(req, res, next) {
  try {
    const token = req.cookies[COOKIE_NAME];

    if (!token) {
      return res.status(401).json({ success: false, message: "Please log in" });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please log in again",
      });
    }

    const [rows] = await pool.query(
      "SELECT id, name, email, role, is_active FROM admins WHERE id = ? LIMIT 1",
      [decoded.id],
    );
    const admin = rows[0];

    if (!admin || !admin.is_active) {
      return res
        .status(401)
        .json({ success: false, message: "Account not available" });
    }

    req.admin = admin;
    next();
  } catch (error) {
    next(error);
  }
}

// Guard 2: only certain roles can pass, e.g. onlyRole("super_admin")
export function onlyRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.admin.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to do this",
      });
    }
    next();
  };
}
