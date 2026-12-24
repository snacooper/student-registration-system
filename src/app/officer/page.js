import { Counts, PageHeader } from "@/components/ui";
import { query } from "@/lib/db";
import { requireRole } from "@/lib/session";

export default async function Page() {
  await requireRole("officer", "admin");
  const rows = await query("SELECT status, COUNT(*) AS total FROM registration GROUP BY status");
  const total = Object.fromEntries(rows.map((r) => [r.status, r.total]));
  return (
    <>
      <PageHeader title="Registration office" description="Registrations by status, all academic years." />
      <Counts
        items={["pending", "validated", "rejected", "cancelled"].map((s) => [
          s[0].toUpperCase() + s.slice(1),
          total[s] ?? 0,
        ])}
      />
    </>
  );
}
