"use server";

import { revalidatePath } from "next/cache";
import { query, withTransaction } from "@/lib/db";
import { ENTITIES } from "@/lib/entities";
import { errorMessage, FormError, readFields } from "@/lib/forms";
import { hashPassword } from "@/lib/password.mjs";
import { requireRole } from "@/lib/session";

function entity(kind) {
  if (!Object.hasOwn(ENTITIES, kind)) throw new FormError("Unknown record type.");
  return ENTITIES[kind];
}

function recordId(id) {
  if (!Number.isInteger(id) || id < 1) throw new FormError("Unknown record.");
  return id;
}

async function run(message, work) {
  try {
    await work();
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message };
}

// id is null when adding a new record
export async function saveRecord(kind, id, formData) {
  await requireRole("admin");
  return run("Saved.", async () => {
    const e = entity(kind);
    const values = readFields(formData, e.fields);
    const columns = Object.keys(values);
    if (id === null) {
      await query(
        `INSERT INTO ${e.table} (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`,
        Object.values(values)
      );
    } else {
      await query(
        `UPDATE ${e.table} SET ${columns.map((c) => `${c} = ?`).join(", ")} WHERE ${e.id} = ?`,
        [...Object.values(values), recordId(id)]
      );
    }
  });
}

export async function deleteRecord(kind, id) {
  await requireRole("admin");
  return run("Deleted.", async () => {
    const e = entity(kind);
    await query(`DELETE FROM ${e.table} WHERE ${e.id} = ?`, [recordId(id)]);
  });
}

const STUDENT_FIELDS = [
  { name: "registration_number", label: "Registration number", max: 20 },
  { name: "first_name", label: "First name", max: 60 },
  { name: "last_name", label: "Last name", max: 60 },
  { name: "birth_date", label: "Birth date", type: "date" },
  { name: "email", label: "Email", type: "email", max: 150 },
  { name: "phone", label: "Phone", max: 20, optional: true },
  { name: "address", label: "Address", max: 255, optional: true },
];

// Saves the student and, if a password is given, their login account, atomically
export async function saveStudent(id, formData) {
  await requireRole("admin");
  return run("Student saved.", async () => {
    const values = readFields(formData, STUDENT_FIELDS);
    const password = String(formData.get("password") ?? "");
    if (password && (password.length < 8 || password.length > 200)) {
      throw new FormError("The password needs 8 to 200 characters.");
    }
    const hash = password ? await hashPassword(password) : null;
    const columns = Object.keys(values);

    await withTransaction(async (db) => {
      let studentId = id;
      let userId = null;
      if (id === null) {
        const [result] = await db.execute(
          `INSERT INTO student (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`,
          Object.values(values)
        );
        studentId = result.insertId;
      } else {
        const [[student]] = await db.execute(
          "SELECT user_id FROM student WHERE student_id = ? FOR UPDATE",
          [recordId(id)]
        );
        if (!student) throw new FormError("This student no longer exists.");
        userId = student.user_id;
        await db.execute(
          `UPDATE student SET ${columns.map((c) => `${c} = ?`).join(", ")} WHERE student_id = ?`,
          [...Object.values(values), id]
        );
      }

      if (userId) {
        // The login email follows the student's email
        await db.execute("UPDATE app_user SET login_email = ? WHERE user_id = ?", [values.email, userId]);
        if (hash) await db.execute("UPDATE app_user SET password_hash = ? WHERE user_id = ?", [hash, userId]);
      } else if (hash) {
        const [user] = await db.execute(
          "INSERT INTO app_user (login_email, password_hash, role) VALUES (?, ?, 'student')",
          [values.email, hash]
        );
        await db.execute("UPDATE student SET user_id = ? WHERE student_id = ?", [user.insertId, studentId]);
      }
    });
  });
}
