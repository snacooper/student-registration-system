// Creates the test accounts: node --env-file=.env.local scripts/seed.mjs
import { randomBytes } from "node:crypto";
import mysql from "mysql2/promise";
import { hashPassword } from "../src/lib/password.mjs";

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
const db = await mysql.createConnection({
  host: DB_HOST,
  port: Number(DB_PORT || 3306),
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  allowPublicKeyRetrieval: ["localhost", "127.0.0.1"].includes(DB_HOST),
});

async function createAccount(email, role) {
  const [found] = await db.execute("SELECT 1 FROM app_user WHERE login_email = ?", [email]);
  if (found.length) return console.log(`${email}: already exists, unchanged`);

  const password = randomBytes(9).toString("base64url");
  await db.beginTransaction();
  try {
    const [user] = await db.execute(
      "INSERT INTO app_user (login_email, password_hash, role) VALUES (?, ?, ?)",
      [email, await hashPassword(password), role]
    );
    if (role === "student") {
      await db.execute(
        `INSERT INTO student (registration_number, first_name, last_name, birth_date, email, user_id)
         VALUES ('TEST-0001', 'Test', 'Student', '2005-01-01', ?, ?)`,
        [email, user.insertId]
      );
    }
    await db.commit();
    console.log(`${email}  password: ${password}`);
  } catch (error) {
    await db.rollback();
    throw error;
  }
}

try {
  await createAccount("admin@univ.test", "admin");
  await createAccount("officer@univ.test", "officer");
  await createAccount("student@univ.test", "student");
} finally {
  await db.end();
}
