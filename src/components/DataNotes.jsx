export default function DataNotes({ issues }) {
  return (
    <section>
      <h2 className="mb-2 text-xl font-semibold">Data notes ({issues.length})</h2>
      <ul className="list-disc space-y-1 pl-5 text-sm">
        {issues.map((issue) => (
          <li key={issue.message}>
            {issue.message}
            {issue.ids.length > 0 && <span className="text-slate-500"> [{issue.ids.join(", ")}]</span>}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-slate-600">Filing dates are not the dates events took effect.</p>
    </section>
  );
}

