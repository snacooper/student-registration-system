import { EmptyState, PageHeader, Panel, StatusBadge } from "@/components/ui";
import { query } from "@/lib/db";
import { requireRole } from "@/lib/session";

export default async function Page() {
  const user = await requireRole("student");
  // Scoped to the signed-in account: a student only ever sees their own data
  const [latest] = await query(
    `SELECT r.status, p.program_name, l.level_name, y.year_label, g.group_name
     FROM student s
     JOIN registration r ON r.student_id = s.student_id
     JOIN program p ON p.program_id = r.program_id
     JOIN study_level l ON l.level_id = r.level_id
     JOIN academic_year y ON y.year_id = r.year_id
     LEFT JOIN study_group g ON g.group_id = r.group_id
     WHERE s.user_id = ?
     ORDER BY y.start_date DESC, r.registration_id DESC
     LIMIT 1`,
    [user.userId]
  );
  return (
    <>
      <PageHeader title="Overview" />
      {latest ? (
        <Panel title={`Latest registration, ${latest.year_label}`}>
          <StatusBadge status={latest.status} />
          <p className="mt-3">{latest.program_name}, {latest.level_name}</p>
          <p className="text-slate-600">Group: {latest.group_name ?? "not assigned yet"}</p>
        </Panel>
      ) : (
        <EmptyState title="No registration yet">Your registration and its status will appear here.</EmptyState>
      )}
    </>
  );
}
