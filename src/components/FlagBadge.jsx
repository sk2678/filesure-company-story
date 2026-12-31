const LABELS = {
  "suspect-unit": "Check unit",
  "loan-date-order": "Check dates",
  "duplicate-merged": "Duplicate merged",
  "id-conflict": "ID clash",
  revision: "Revised",
  replaced: "Replaced",
  "shareholder-change": "Shareholders changed",
  "part-year": "Part year",
  missing: "No accounts",
};

export default function FlagBadge({ type }) {
  return (
    <span className="inline-block rounded-sm border border-amber-700 bg-amber-50 px-1.5 text-xs font-medium text-amber-900">
      {LABELS[type] ?? type}
    </span>
  );
}
