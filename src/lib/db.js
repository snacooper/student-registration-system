import "server-only";
import mysql from "mysql2/promise";

function createPool() {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
  if (!DB_HOST || !DB_USER || !DB_NAME) {
    throw new Error("Database settings are missing. Check .env.local");
  }
  return mysql.createPool({
    host: DB_HOST,
    port: Number(DB_PORT || 3306),
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    connectionLimit: 10,
    charset: "utf8mb4",
    dateStrings: true, // keep DATE values as "YYYY-MM-DD"
    // MySQL 8 password login without TLS: allowed only for a server on this machine
    allowPublicKeyRetrieval: ["localhost", "127.0.0.1"].includes(DB_HOST),
  });
}

// One pool per server process, reused across hot reloads in development
function getPool() {
  globalThis.mysqlPool ??= createPool();
  return globalThis.mysqlPool;
}

// Always pass user input in params, never inside the SQL string
export async function query(sql, params = []) {
  const [result] = await getPool().execute(sql, params);
  return result;
}

// Runs work(connection) atomically: commit on success, rollback on error
export async function withTransaction(work) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
