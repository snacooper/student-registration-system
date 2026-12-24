import { Panel, StatusBadge } from "./ui";

function List({ items }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-sm text-slate-600">{label}</dt>
          <dd className="break-words">{value || <span className="text-slate-500">Not provided</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

export function StudentInfo({ student }) {
  return (
    <Panel title="Student">
      <List items={[
        ["Registration number", student.registration_number],
        ["Name", `${student.last_name} ${student.first_name}`],
        ["Birth date", student.birth_date],
        ["Email", student.email],
        ["Phone", student.phone],
        ["Address", student.address],
      ]} />
    </Panel>
  );
}

export default function RegistrationDetails({ registration: r }) {
  return (
    <div className="space-y-4">
      <Panel title="Registration">
        <div className="mb-4"><StatusBadge status={r.status} /></div>
        <List items={[
          ["Program", r.program_name],
          ["Study level", r.level_name],
          ["Academic year", r.year_label],
          ["Group", r.group_name ?? "Not assigned"],
          ["Submitted on", r.registration_date],
          ["Verified by", r.verifier ?? "Not verified"],
        ]} />
      </Panel>
      <StudentInfo student={r} />
    </div>
  );
}
