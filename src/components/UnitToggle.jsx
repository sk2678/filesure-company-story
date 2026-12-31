export default function UnitToggle({ year, asCrores, onChange }) {
  return (
    <fieldset className="flex flex-wrap items-center gap-2 text-sm">
      <legend className="mb-1">FY {year.financialYear} ({year.id}) looks like crores labelled as lakhs.</legend>
      {[[false, "As filed"], [true, "Read as crores"]].map(([value, label]) => (
        <button key={label} type="button" aria-pressed={asCrores === value} onClick={() => onChange(value)}
          className="min-h-10 rounded-sm border border-slate-800 px-3 aria-pressed:bg-slate-800 aria-pressed:text-white">
          {label}
        </button>
      ))}
      {asCrores && <span className="text-amber-800">This is our reading, not the filed figure.</span>}
    </fieldset>
  );
}
