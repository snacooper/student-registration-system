import { submitRegistration } from "@/app/registrations/actions";
import FormDialog from "@/components/FormDialog";
import RegistrationTable from "@/components/RegistrationTable";
import { EmptyState, PageHeader } from "@/components/ui";
import { findOwnRegistrations, getOptions, registrationFields } from "@/lib/registrations";
import { requireRole } from "@/lib/session";

export default async function Page() {
  const user = await requireRole("student");
  const [rows, options] = await Promise.all([findOwnRegistrations(user.userId), getOptions()]);
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader title="My registrations" />
        <FormDialog primary trigger="New registration" title="New registration" submit="Submit"
          fields={registrationFields(options)} action={submitRegistration} />
      </div>
      {rows.length === 0 ? <EmptyState title="No registration yet" /> : <RegistrationTable rows={rows} base="/student/registrations" />}
    </>
  );
}
