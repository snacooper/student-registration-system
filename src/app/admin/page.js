import { Counts, PageHeader } from "@/components/ui";
import { query } from "@/lib/db";
import { requireRole } from "@/lib/session";

export default async function Page() {
  await requireRole("admin");
  const [n] = await query(
    `SELECT (SELECT COUNT(*) FROM program) AS programs,
            (SELECT COUNT(*) FROM study_level) AS levels,
            (SELECT COUNT(*) FROM academic_year) AS years,
            (SELECT COUNT(*) FROM study_group) AS study_groups`
  );
  return (
    <>
      <PageHeader title="Administration" description="Current totals in the department database." />
      <Counts
        items={[
          ["Programs", n.programs],
          ["Study levels", n.levels],
          ["Academic years", n.years],
          ["Study groups", n.study_groups],
        ]}
      />
    </>
  );
}
