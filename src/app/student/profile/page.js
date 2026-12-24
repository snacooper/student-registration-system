import { StudentInfo } from "@/components/RegistrationDetails";
import { EmptyState, PageHeader } from "@/components/ui";
import { query } from "@/lib/db";
import { requireRole } from "@/lib/session";

export default async function Page() {
  const user = await requireRole("student");
  const [student] = await query(
    "SELECT registration_number, first_name, last_name, birth_date, email, phone, address FROM student WHERE user_id = ?",
    [user.userId]
  );
  return (
    <>
      <PageHeader title="My information" description="To correct something, contact the department administration." />
      {student ? <StudentInfo student={student} /> : <EmptyState title="No student record is linked to your account" />}
    </>
  );
}
