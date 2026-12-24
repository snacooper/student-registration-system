import { Counts, PageHeader } from "@/components/ui";
import { query } from "@/lib/db";
import { requireRole } from "@/lib/session";

export default async function Page() {
  await requireRole("admin");
  const [n] = await query(
    `SELECT (SELECT COUNT(*) FROM student) AS students,
            (SELECT COUNT(*) FROM program) AS programs,
            (SELECT COUNT(*) FROM study_group) AS study_groups,
            (SELECT COUNT(*) FROM registration WHERE status = 'pending') AS pending`
  );
  return (
    <>
      <PageHeader title="Administration" description="Current totals in the department database." />
      <Counts
        items={[
          ["Students", n.students],
          ["Programs", n.programs],
          ["Study groups", n.study_groups],
          ["Pending registrations", n.pending],
        ]}
      />
    </>
  );
}
