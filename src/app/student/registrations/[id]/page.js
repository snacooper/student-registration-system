import Link from "next/link";
import { notFound } from "next/navigation";
import RegistrationDetails from "@/components/RegistrationDetails";
import { PageHeader } from "@/components/ui";
import { getRegistration } from "@/lib/registrations";
import { requireRole } from "@/lib/session";

export default async function Page({ params }) {
  const user = await requireRole("student");
  const r = await getRegistration((await params).id, user);
  if (!r) notFound();
  return (
    <>
      <Link href="/student/registrations" className="text-sm underline">Back to my registrations</Link>
      <PageHeader title="Registration details" />
      {r.status === "validated" && (
        <p className="mb-4"><Link href={`/print/confirmation/${r.registration_id}`} className="font-medium underline">Registration confirmation</Link></p>
      )}
      <RegistrationDetails registration={r} />
    </>
  );
}
