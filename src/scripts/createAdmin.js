import "dotenv/config";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import bcrypt from "bcryptjs";
import pool from "../config/db.js";

const rl = readline.createInterface({ input, output });

try {
  const name = (await rl.question("Admin name: ")).trim();
  const email = (await rl.question("Admin email: ")).trim().toLowerCase();
  const password = await rl.question("Password (minimum 8 characters): ");

  if (!name || !email.includes("@")) {
    throw new Error("Please enter a valid name and email.");
  }
  if (password.length < 8) {
    throw new Error("Password must be at least 8 characters.");
  }

  const [existing] = await pool.query("SELECT id FROM admins WHERE email = ?", [
    email,
  ]);
  if (existing.length > 0) {
    throw new Error("An admin with this email already exists.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await pool.query(
    "INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, 'super_admin')",
    [name, email, passwordHash],
  );

  console.log("✅ Super admin created:", email);
} catch (error) {
  console.error("❌", error.message);
} finally {
  rl.close();
  await pool.end();
}
