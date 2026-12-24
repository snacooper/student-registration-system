import { deleteRecord, saveRecord } from "@/app/admin/actions";
import { query } from "@/lib/db";
import { ENTITIES } from "@/lib/entities";
import { requireRole } from "@/lib/session";
import FormDialog from "./FormDialog";
import { EmptyState, PageHeader, Table } from "./ui";

// List, add, edit and delete for one kind of reference data
export default async function ReferencePage({ kind, title }) {
  await requireRole("admin");
  const e = ENTITIES[kind];
  const fields = await Promise.all(
    e.fields.map(async ({ from, ...field }) => (from ? { ...field, options: await query(from) } : field))
  );
  const rows = await query(`SELECT * FROM ${e.table} ORDER BY ${e.order}`);
  const shown = fields.map((f) => f.name).filter((name) => name !== "capacity");
  const text = (row, name) => {
    const field = fields.find((f) => f.name === name);
    return field.options?.find((o) => o.value === row[name])?.label ?? row[name];
  };
  const head = fields.filter((f) => shown.includes(f.name)).map((f) => f.label.split(" (")[0]);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader title={title} />
        <FormDialog primary trigger={`Add ${e.noun}`} title={`Add ${e.noun}`} fields={fields} action={saveRecord.bind(null, kind, null)} />
      </div>
      {rows.length === 0 ? (
        <EmptyState title={`No ${e.noun} yet`}>Use the “Add {e.noun}” button to create one.</EmptyState>
      ) : (
        <Table head={[...head, ...(kind === "groups" ? ["Seats used"] : []), "Actions"]}>
          {rows.map((row) => (
            <tr key={row[e.id]}>
              {shown.map((name) => <td key={name}>{text(row, name)}</td>)}
              {kind === "groups" && <td className="tabular-nums">{row.assigned_count} of {row.capacity}</td>}
              <td>
                <div className="flex gap-2">
                  <FormDialog trigger="Edit" title={`Edit ${e.noun}`} fields={fields} values={row} action={saveRecord.bind(null, kind, row[e.id])} />
                  <FormDialog danger trigger="Delete" title={`Delete ${e.noun}?`} submit="Delete" action={deleteRecord.bind(null, kind, row[e.id])}>
                    <p className="text-sm">“{row[shown[0]]}” will be removed permanently.</p>
                  </FormDialog>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
