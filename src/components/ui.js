export const buttonClass =
  "rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-900 disabled:opacity-60";

export function PageHeader({ title, description }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-semibold text-brand-900">{title}</h1>
      {description && <p className="mt-1 text-slate-600">{description}</p>}
    </div>
  );
}

export function Panel({ title, children }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white">
      {title && <h2 className="border-b border-slate-200 px-5 py-3 font-semibold">{title}</h2>}
      <div className="p-5">{children}</div>
    </section>
  );
}

// A row of counts. items: [[label, value], ...]
export function Counts({ items }) {
  return (
    <dl className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 lg:grid-cols-4">
      {items.map(([label, value]) => (
        <div key={label} className="bg-white px-5 py-4">
          <dt className="text-sm text-slate-600">{label}</dt>
          <dd className="mt-1 text-3xl font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const STATUS = {
  pending: "bg-amber-100 text-amber-900",
  validated: "bg-emerald-100 text-emerald-900",
  rejected: "bg-red-100 text-red-900",
  cancelled: "bg-slate-200 text-slate-800",
};

export function StatusBadge({ status }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-sm font-medium capitalize ${STATUS[status] ?? ""}`}>
      {status}
    </span>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <p className="font-medium">{title}</p>
      {children && <p className="mt-1 text-sm text-slate-600">{children}</p>}
    </div>
  );
}

// Success and error messages (used by the forms in Stage 5)
export function Alert({ type = "success", children }) {
  const colors = type === "error"
    ? "border-red-300 bg-red-50 text-red-900"
    : "border-emerald-300 bg-emerald-50 text-emerald-900";
  return (
    <p role={type === "error" ? "alert" : "status"} className={`rounded-md border px-4 py-3 text-sm ${colors}`}>
      {children}
    </p>
  );
}

// Wide tables scroll sideways on small screens. head: column titles
export function Table({ head, children }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50">
          <tr>{head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100 [&_td]:px-4 [&_td]:py-3">{children}</tbody>
      </table>
    </div>
  );
}
