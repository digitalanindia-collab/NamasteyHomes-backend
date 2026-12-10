import "dotenv/config";
import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4",
  timezone: "Z",
  decimalNumbers: true,
});

// Every new connection works in UTC, so timestamps are consistent
pool.pool.on("connection", (connection) => {
  connection.query("SET time_zone = '+00:00'");
});

export default pool;
