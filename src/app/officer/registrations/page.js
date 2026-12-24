import Link from "next/link";
import { recordRegistration } from "@/app/registrations/actions";
import FormDialog from "@/components/FormDialog";
import RegistrationTable from "@/components/RegistrationTable";
import { buttonClass, EmptyState, PageHeader } from "@/components/ui";
import { findRegistrations, getOptions, readFilters, registrationFields, STATUSES } from "@/lib/registrations";
import { requireRole } from "@/lib/session";

const control = "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm";

export default async function Page({ searchParams }) {
  await requireRole("officer", "admin");
  const filters = readFilters(await searchParams);
  const [rows, options] = await Promise.all([findRegistrations(filters, 201), getOptions()]);
  const selects = [
    ["status", "All statuses", STATUSES.map((s) => ({ value: s, label: s }))],
    ["year_id", "All years", options.years],
    ["program_id", "All programs", options.programs],
    ["level_id", "All levels", options.levels],
    ["group_id", "All groups", options.groups],
  ];

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader title="Registrations" />
        <FormDialog primary trigger="Record registration" title="Record registration"
          fields={[{ name: "registration_number", label: "Student registration number", max: 20 }, ...registrationFields(options)]}
          action={recordRegistration} />
      </div>
      {/* key resets the controls when the filters in the address change */}
      <form key={JSON.stringify(filters)} role="search" className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={filters.q} aria-label="Name or registration number" placeholder="Name or number" className={control} />
        {selects.map(([name, all, items]) => (
          <select key={name} name={name} aria-label={all} defaultValue={filters[name] ?? ""} className={`${control} max-w-full`}>
            <option value="">{all}</option>
            {items.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ))}
        <button className={buttonClass}>Filter</button>
        <Link href="/officer/registrations" className="self-center text-sm underline">Clear</Link>
      </form>
      {rows.length === 0 ? (
        <EmptyState title="No registration found" />
      ) : (
        <>
          <p className="mb-2 text-sm">
            <Link href={{ pathname: "/print/list", query: filters }} className="font-medium text-brand-700 underline">Printable list</Link>
          </p>
          <RegistrationTable rows={rows.slice(0, 200)} base="/officer/registrations" showStudent />
          {rows.length > 200 && <p className="mt-3 text-sm text-slate-600">Showing the first 200. Filter to narrow the list.</p>}
        </>
      )}
    </>
  );
}
