"use server";

import { revalidatePath } from "next/cache";
import { query } from "@/lib/db";
import { errorMessage, FormError, readFields } from "@/lib/forms";
import { requireRole } from "@/lib/session";

const CHOICES = [
  { name: "program_id", label: "Program", type: "select" },
  { name: "level_id", label: "Study level", type: "select" },
  { name: "year_id", label: "Academic year", type: "select" },
];

async function run(message, work) {
  try {
    await work();
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
  revalidatePath("/", "layout");
  return { ok: true, message };
}

// New registrations are always pending, with no group and no verifier
async function insert(studentId, formData) {
  const v = readFields(formData, CHOICES);
  await query(
    `INSERT INTO registration (registration_date, student_id, program_id, level_id, year_id)
     VALUES (CURDATE(), ?, ?, ?, ?)`,
    [studentId, v.program_id, v.level_id, v.year_id]
  );
}

export async function submitRegistration(formData) {
  const user = await requireRole("student");
  return run("Registration submitted.", async () => {
    // The student comes from the signed-in account, never from the form
    const [student] = await query("SELECT student_id FROM student WHERE user_id = ?", [user.userId]);
    if (!student) throw new FormError("No student record is linked to your account.");
    await insert(student.student_id, formData);
  });
}

export async function recordRegistration(formData) {
  await requireRole("officer", "admin");
  return run("Registration recorded.", async () => {
    const number = String(formData.get("registration_number") ?? "").trim();
    const [student] = await query("SELECT student_id FROM student WHERE registration_number = ?", [number]);
    if (!student) throw new FormError("No student has this registration number.");
    await insert(student.student_id, formData);
  });
}

// Each change is one statement, so it is atomic together with its triggers.
// The status condition stops two people from deciding the same registration.
async function change(sql, values) {
  const result = await query(sql, values);
  if (result.affectedRows === 0) throw new FormError("This registration has changed. Reload the page.");
}

export async function decideRegistration(id, status) {
  const user = await requireRole("officer", "admin");
  return run(status === "validated" ? "Registration validated." : "Registration rejected.", async () => {
    if (!["validated", "rejected"].includes(status)) throw new FormError("Unknown decision.");
    await change(
      "UPDATE registration SET status = ?, verified_by = ? WHERE registration_id = ? AND status = 'pending'",
      [status, user.userId, Number(id)]
    );
  });
}

export async function cancelRegistration(id) {
  await requireRole("officer", "admin");
  return run("Registration cancelled.", () =>
    // Releases the seat; the previous verifier is kept
    change(
      "UPDATE registration SET status = 'cancelled', group_id = NULL WHERE registration_id = ? AND status IN ('pending', 'validated')",
      [Number(id)]
    )
  );
}

export async function assignGroup(id, formData) {
  await requireRole("officer", "admin");
  return run("Group updated.", async () => {
    const v = readFields(formData, [{ name: "group_id", label: "Group", type: "select", optional: true }]);
    await change("UPDATE registration SET group_id = ? WHERE registration_id = ? AND status = 'validated'", [
      v.group_id,
      Number(id),
    ]);
  });
}
