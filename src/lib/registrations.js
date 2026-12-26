import "server-only";
import { query } from "@/lib/db";

export const STATUSES = ["pending", "validated", "rejected", "cancelled"];

const SELECT = `
  SELECT r.registration_id, r.registration_date, r.status, r.program_id, r.level_id, r.year_id, r.group_id,
         s.registration_number, s.first_name, s.last_name, s.birth_date, s.email, s.phone, s.address,
         p.program_name, l.level_name, y.year_label, g.group_name, v.login_email AS verifier
  FROM registration r
  JOIN student s ON s.student_id = r.student_id
  JOIN program p ON p.program_id = r.program_id
  JOIN study_level l ON l.level_id = r.level_id
  JOIN academic_year y ON y.year_id = r.year_id
  LEFT JOIN study_group g ON g.group_id = r.group_id
  LEFT JOIN app_user v ON v.user_id = r.verified_by`;

const isId = (value) => /^[1-9]\d{0,8}$/.test(String(value ?? ""));

// Keeps only well-formed filter values from the address bar
export function readFilters(params) {
  const filters = { q: String(params.q ?? "").trim().slice(0, 100) };
  if (STATUSES.includes(params.status)) filters.status = params.status;
  for (const key of ["year_id", "program_id", "level_id", "group_id"]) {
    if (isId(params[key])) filters[key] = String(params[key]);
  }
  return filters;
}

export async function findRegistrations(filters, limit) {
  const where = [];
  const values = [];
  for (const key of ["status", "year_id", "program_id", "level_id", "group_id"]) {
    if (filters[key]) {
      where.push(`r.${key} = ?`);
      values.push(filters[key]);
    }
  }
  if (filters.q) {
    const like = `%${filters.q.replace(/[\\%_]/g, "\\$&")}%`;
    where.push("(s.registration_number LIKE ? OR CONCAT(s.first_name, ' ', s.last_name) LIKE ? OR CONCAT(s.last_name, ' ', s.first_name) LIKE ?)");
    values.push(like, like, like);
  }
  return query(
    `${SELECT} ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
     ORDER BY y.start_date DESC, s.last_name, s.first_name ${limit ? `LIMIT ${Number(limit)}` : ""}`,
    values
  );
}

// Officers load any registration, students only their own, every other role none
export async function getRegistration(id, user) {
  if (!isId(id) || !["student", "officer"].includes(user.role)) return null;
  const own = user.role === "student";
  const [row] = await query(
    `${SELECT} WHERE r.registration_id = ?${own ? " AND s.user_id = ?" : ""}`,
    own ? [id, user.userId] : [id]
  );
  return row ?? null;
}

export async function findOwnRegistrations(userId) {
  return query(`${SELECT} WHERE s.user_id = ? ORDER BY y.start_date DESC, r.registration_id DESC`, [userId]);
}

export async function getOptions() {
  const [programs, levels, years, groups] = await Promise.all([
    query("SELECT program_id AS value, program_name AS label FROM program ORDER BY program_name"),
    query("SELECT level_id AS value, level_name AS label FROM study_level ORDER BY level_code"),
    query("SELECT year_id AS value, year_label AS label FROM academic_year ORDER BY start_date DESC"),
    query(`SELECT g.group_id AS value, CONCAT(g.group_name, ', ', p.program_code, ' ', l.level_code, ' ', y.year_label) AS label
           FROM study_group g JOIN program p USING (program_id) JOIN study_level l USING (level_id)
           JOIN academic_year y USING (year_id) ORDER BY y.start_date DESC, g.group_name`),
  ]);
  return { programs, levels, years, groups };
}

export const registrationFields = ({ programs, levels, years }) => [
  { name: "program_id", label: "Program", type: "select", options: programs },
  { name: "level_id", label: "Study level", type: "select", options: levels },
  { name: "year_id", label: "Academic year", type: "select", options: years },
];
