import Link from "next/link";
import { StatusBadge, Table } from "./ui";

export default function RegistrationTable({ rows, base, showStudent }) {
  const head = [...(showStudent ? ["Number", "Student"] : []), "Program", "Level", "Year", "Group", "Status", ""];
  return (
    <Table head={head}>
      {rows.map((r) => (
        <tr key={r.registration_id}>
          {showStudent && <td>{r.registration_number}</td>}
          {showStudent && <td>{r.last_name} {r.first_name}</td>}
          <td>{r.program_name}</td>
          <td>{r.level_name}</td>
          <td className="whitespace-nowrap">{r.year_label}</td>
          <td>{r.group_name ?? "—"}</td>
          <td><StatusBadge status={r.status} /></td>
          <td><Link href={`${base}/${r.registration_id}`} className="font-medium text-brand-700 underline">View</Link></td>
        </tr>
      ))}
    </Table>
  );
}
