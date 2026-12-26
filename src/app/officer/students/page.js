import { saveStudent } from "@/app/officer/actions";
import FormDialog from "@/components/FormDialog";
import { buttonClass, EmptyState, PageHeader, Table } from "@/components/ui";
import { query } from "@/lib/db";
import { requireRole } from "@/lib/session";

const FIELDS = [
  { name: "registration_number", label: "Registration number", max: 20 },
  { name: "first_name", label: "First name", max: 60 },
  { name: "last_name", label: "Last name", max: 60 },
  { name: "birth_date", label: "Birth date", type: "date" },
  { name: "email", label: "Email", type: "email", max: 150 },
  { name: "phone", label: "Phone", max: 20, optional: true },
  { name: "address", label: "Address", max: 255, optional: true },
];
const password = (label) => ({ name: "password", label, type: "password", max: 200, optional: true });

export default async function Page({ searchParams }) {
  await requireRole("officer");
  const q = String((await searchParams).q ?? "").trim().slice(0, 100);
  const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const students = await query(
    `SELECT student_id, registration_number, first_name, last_name, birth_date,
            email, phone, address, user_id IS NOT NULL AS has_account
     FROM student
     WHERE registration_number LIKE ? OR CONCAT(first_name, ' ', last_name) LIKE ?
        OR CONCAT(last_name, ' ', first_name) LIKE ?
     ORDER BY last_name, first_name
     LIMIT 101`,
    [like, like, like]
  );
  const shown = students.slice(0, 100);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader title="Students" />
        <FormDialog primary trigger="Add student" title="Add student"
          fields={[...FIELDS, password("Account password, leave empty for no account")]}
          action={saveStudent.bind(null, null)} />
      </div>
      <form className="mb-4 flex gap-2" role="search">
        <input name="q" defaultValue={q} aria-label="Search by name or registration number" placeholder="Name or registration number"
          className="w-full max-w-sm rounded-md border border-slate-300 bg-white px-3 py-2 text-sm" />
        <button className={buttonClass}>Search</button>
      </form>
      {shown.length === 0 ? (
        <EmptyState title={q ? "No student matches your search" : "No student yet"} />
      ) : (
        <Table head={["Number", "Name", "Email", "Account", "Actions"]}>
          {shown.map((s) => (
            <tr key={s.student_id}>
              <td>{s.registration_number}</td>
              <td>{s.last_name} {s.first_name}</td>
              <td>{s.email}</td>
              <td>{s.has_account ? "Yes" : "No"}</td>
              <td>
                <FormDialog trigger="Edit" title="Edit student" values={s}
                  fields={[...FIELDS, password(s.has_account ? "New password, leave empty to keep" : "Account password, leave empty for no account")]}
                  action={saveStudent.bind(null, s.student_id)} />
              </td>
            </tr>
          ))}
        </Table>
      )}
      {students.length > 100 && <p className="mt-3 text-sm text-slate-600">Showing the first 100. Search to narrow the list.</p>}
    </>
  );
}
