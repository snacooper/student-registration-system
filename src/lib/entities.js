import "server-only";

// Reference data the administrator manages. Table and column names come only
// from this file, never from the browser. Columns match the database exactly.
export const ENTITIES = {
  programs: {
    table: "program", id: "program_id", noun: "program", order: "program_code",
    fields: [
      { name: "program_code", label: "Code", max: 10 },
      { name: "program_name", label: "Name", max: 100 },
    ],
  },
  levels: {
    table: "study_level", id: "level_id", noun: "study level", order: "level_code",
    fields: [
      { name: "level_code", label: "Code", max: 5 },
      { name: "level_name", label: "Name", max: 50 },
    ],
  },
  years: {
    table: "academic_year", id: "year_id", noun: "academic year", order: "start_date DESC",
    fields: [
      { name: "year_label", label: "Label (for example 2026-2027)", max: 9 },
      { name: "start_date", label: "Start date", type: "date" },
      { name: "end_date", label: "End date", type: "date" },
    ],
  },
  groups: {
    table: "study_group", id: "group_id", noun: "study group", order: "year_id DESC, group_name",
    // assigned_count is deliberately absent: only the database triggers change it
    fields: [
      { name: "group_name", label: "Group name", max: 30 },
      { name: "capacity", label: "Capacity", type: "number" },
      { name: "program_id", label: "Program", type: "select", from: "SELECT program_id AS value, program_name AS label FROM program ORDER BY program_name" },
      { name: "level_id", label: "Study level", type: "select", from: "SELECT level_id AS value, level_name AS label FROM study_level ORDER BY level_code" },
      { name: "year_id", label: "Academic year", type: "select", from: "SELECT year_id AS value, year_label AS label FROM academic_year ORDER BY start_date DESC" },
    ],
  },
};
