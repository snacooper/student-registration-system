import "server-only";

export class FormError extends Error {}

// Server-side validation: the browser's checks can be bypassed
export function readFields(formData, fields) {
  const values = {};
  for (const f of fields) {
    const value = String(formData.get(f.name) ?? "").trim();
    if (!value) {
      if (!f.optional) throw new FormError(`${f.label} is required.`);
      values[f.name] = null;
      continue;
    }
    if (f.max && value.length > f.max) throw new FormError(`${f.label}: at most ${f.max} characters.`);
    if ((f.type === "number" || f.type === "select") && !/^[1-9]\d{0,8}$/.test(value)) {
      throw new FormError(`${f.label} must be a positive whole number.`);
    }
    if (f.type === "date") {
      const date = new Date(`${value}T00:00:00Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime()) || !date.toISOString().startsWith(value)) {
        throw new FormError(`${f.label} is not a valid date.`);
      }
    }
    if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      throw new FormError(`${f.label} is not a valid email address.`);
    }
    values[f.name] = value;
  }
  return values;
}

const DUPLICATES = {
  program_code: "A program with this code already exists.",
  level_code: "A study level with this code already exists.",
  year_label: "This academic year already exists.",
  uq_active_registration: "This student already has a pending or validated registration for this program and year.",
  uq_group_name: "This group already exists for that program, level and year.",
  registration_number: "This registration number is already used.",
  login_email: "An account with this email already exists.",
  email: "Another student already uses this email.",
};

// Turns a database error into a message a person can act on
export function errorMessage(error) {
  if (error instanceof FormError) return error.message;
  const text = error.sqlMessage ?? "";
  if (error.code === "ER_DUP_ENTRY") {
    const key = Object.keys(DUPLICATES).find((k) => new RegExp(`[.']${k}'`).test(text));
    return DUPLICATES[key] ?? "This record already exists.";
  }
  if (error.code === "ER_ROW_IS_REFERENCED_2") return "Not possible: other records depend on this one.";
  if (error.code === "ER_SIGNAL_EXCEPTION") return `${text}.`; // messages from our triggers
  if (error.code === "ER_NO_REFERENCED_ROW_2" && text.includes("fk_reg_group")) {
    return "The group does not match this program, level and year.";
  }
  if (error.code === "ER_NO_REFERENCED_ROW_2") return "A selected item no longer exists. Reload the page.";
  if (error.code === "ER_CHECK_CONSTRAINT_VIOLATED" || error.errno === 4025) {
    if (text.includes("chk_occupancy")) return "Not enough seats: a group cannot hold more students than its capacity.";
    if (text.includes("chk_year_dates")) return "The end date must be after the start date.";
    if (text.includes("chk_capacity")) return "Capacity must be positive.";
  }
  console.error("Database error:", error);
  return "The change could not be saved. Please try again.";
}
