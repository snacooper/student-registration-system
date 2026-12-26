"use server";

import { revalidatePath } from "next/cache";
import { query } from "@/lib/db";
import { ENTITIES } from "@/lib/entities";
import { errorMessage, FormError, readFields } from "@/lib/forms";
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
