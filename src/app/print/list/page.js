import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import { findRegistrations, getOptions, readFilters } from "@/lib/registrations";
import { requireRole } from "@/lib/session";

export default async function Page({ searchParams }) {
  await requireRole("officer", "admin");
  const filters = readFilters(await searchParams);
  const [rows, options] = await Promise.all([findRegistrations(filters), getOptions()]);
  const name = (list, value) => list.find((o) => String(o.value) === value)?.label;
  const applied = [
    filters.status && `Status: ${filters.status}`,
    name(options.years, filters.year_id),
    name(options.programs, filters.program_id),
    name(options.levels, filters.level_id),
    filters.group_id && `Group ${name(options.groups, filters.group_id)}`,
    filters.q && `Search: ${filters.q}`,
  ].filter(Boolean);

  return (
    <main className="mx-auto w-full max-w-4xl space-y-4 bg-white p-6">
      <Link href="/officer/registrations" className="text-sm underline print:hidden">Back</Link>
      <h1 className="text-xl font-semibold">{filters.group_id ? "Group list" : "Student registration list"}</h1>
      <p className="text-sm">{applied.join(" · ") || "All registrations"}. {rows.length} in total.</p>
      <PrintButton />
      <div className="overflow-x-auto print:overflow-visible">
      <table className="w-full border-collapse text-left text-sm [&_td]:border [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:px-2 [&_th]:py-1">
        <thead>
          <tr>{["#", "Number", "Student", "Program", "Level", "Year", "Group", "Status"].map((h) => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.registration_id}>
              <td>{i + 1}</td>
              <td>{r.registration_number}</td>
              <td>{r.last_name} {r.first_name}</td>
              <td>{r.program_name}</td>
              <td>{r.level_name}</td>
              <td>{r.year_label}</td>
              <td>{r.group_name ?? "—"}</td>
              <td>{r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </main>
  );
}
