import Link from "next/link";
import { notFound } from "next/navigation";
import { assignGroup, cancelRegistration, decideRegistration } from "@/app/registrations/actions";
import FormDialog from "@/components/FormDialog";
import RegistrationDetails from "@/components/RegistrationDetails";
import { PageHeader } from "@/components/ui";
import { query } from "@/lib/db";
import { getRegistration } from "@/lib/registrations";
import { requireRole } from "@/lib/session";

export default async function Page({ params }) {
  const user = await requireRole("officer", "admin");
  const r = await getRegistration((await params).id, user);
  if (!r) notFound();
  const id = r.registration_id;
  const groups = r.status === "validated"
    ? await query(
        `SELECT group_id AS value, CONCAT(group_name, ' (', assigned_count, ' of ', capacity, ' seats used)') AS label
         FROM study_group WHERE program_id = ? AND level_id = ? AND year_id = ? ORDER BY group_name`,
        [r.program_id, r.level_id, r.year_id]
      )
    : [];

  return (
    <>
      <Link href="/officer/registrations" className="text-sm underline">Back to registrations</Link>
      <PageHeader title={`${r.last_name} ${r.first_name}`} />
      <div className="mb-4 flex flex-wrap gap-2">
        {r.status === "pending" && (
          <>
            <FormDialog primary trigger="Validate" title="Validate this registration?" submit="Validate" action={decideRegistration.bind(null, id, "validated")}>
              <p className="text-sm">Check the student information first.</p>
            </FormDialog>
            <FormDialog danger trigger="Reject" title="Reject this registration?" submit="Reject" action={decideRegistration.bind(null, id, "rejected")}>
              <p className="text-sm">This decision is final.</p>
            </FormDialog>
          </>
        )}
        {r.status === "validated" && (
          <>
            <FormDialog primary trigger={r.group_id ? "Change group" : "Assign group"} title="Study group" values={r}
              fields={[{ name: "group_id", label: "Group", type: "select", options: groups, optional: true }]}
              action={assignGroup.bind(null, id)}>
              {groups.length === 0 && <p className="text-sm">No group exists for this program, level and year.</p>}
            </FormDialog>
            <Link href={`/print/confirmation/${id}`} className="self-center text-sm font-medium underline">Confirmation</Link>
          </>
        )}
        {(r.status === "pending" || r.status === "validated") && (
          <FormDialog danger trigger="Cancel registration" title="Cancel this registration?" submit="Cancel registration" action={cancelRegistration.bind(null, id)}>
            <p className="text-sm">This is final and releases the group seat.</p>
          </FormDialog>
        )}
      </div>
      <RegistrationDetails registration={r} />
    </>
  );
}
