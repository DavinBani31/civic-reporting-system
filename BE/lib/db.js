const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "db_pelaporan",
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  queueLimit: 0,
  namedPlaceholders: true,
  dateStrings: true,
});

function normalizeParams(params = []) {
  if (!Array.isArray(params)) return params;

  return params.map((value) => {
    if (value === undefined) return null;
    if (typeof value === "number" && Number.isNaN(value)) return null;
    return value;
  });
}

async function query(sql, params = []) {
  const safeParams = normalizeParams(params);
  const [rows] = safeParams.length ? await pool.execute(sql, safeParams) : await pool.query(sql);
  return rows;
}

async function transaction(callback) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function testConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    return true;
  } finally {
    connection.release();
  }
}

module.exports = { pool, query, transaction, testConnection };
