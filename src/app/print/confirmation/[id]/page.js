import { notFound } from "next/navigation";
import PrintButton from "@/components/PrintButton";
import { getRegistration } from "@/lib/registrations";
import { requireRole } from "@/lib/session";

export default async function Page({ params }) {
  const user = await requireRole("student", "officer", "admin");
  const r = await getRegistration((await params).id, user);
  if (!r || r.status !== "validated") notFound();
  return (
    <main className="mx-auto w-full max-w-2xl space-y-5 bg-white p-8">
      <h1 className="text-2xl font-semibold">Registration confirmation</h1>
      <p>
        This confirms that {r.first_name} {r.last_name}, registration number {r.registration_number}, born on {r.birth_date},
        is registered for the academic year {r.year_label}.
      </p>
      <p>Program: {r.program_name}<br />Study level: {r.level_name}<br />Group: {r.group_name ?? "Not yet assigned"}</p>
      <p className="text-sm text-slate-600">Reference {r.registration_id}. Submitted on {r.registration_date}.</p>
      <PrintButton />
    </main>
  );
}
