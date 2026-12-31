import { formatLakhs, formatOriginal, formatGrowth } from "../lib/format.js";
import FlagBadge from "./FlagBadge.jsx";

// Detail panel for the selected year. It stays open, so it works with touch.
export default function ChartTooltip({ year, asCrores }) {
  const title = <strong>FY {year.financialYear}</strong>;
  if (year.status === "missing")
    return <div className="border-l-4 border-amber-600 pl-3 text-sm">{title}: no accounts in this file. This is a gap, not zero.</div>;
  const shown = asCrores && year.ifCrores ? year.ifCrores : year;
  const original = (f) => `revenue ${formatOriginal(f.original.revenue, f.original.unit)}, profit ${formatOriginal(f.original.profit, f.original.unit)}`;
  return (
    <div className="border-l-4 border-slate-800 pl-3 text-sm" aria-live="polite">
      <p>{title} {year.partYear && <FlagBadge type="part-year" />} {year.suspectUnit && <FlagBadge type="suspect-unit" />}</p>
      <p>Revenue {formatLakhs(shown.revenueLakhs)}, profit {formatLakhs(shown.profitLakhs)}</p>
      <p>Filed as {original(year)} ({year.id}, filed on {year.filed})</p>
      {year.replaced.map((f) => <p key={f.id}>Replaced filing {f.id}: {original(f)}</p>)}
      <p>Revenue growth: {formatGrowth(year.revenueGrowth)}{year.growthFromPartYear && year.revenueGrowth.pct != null && " (compared with a part year, so not like for like)"}</p>
    </div>
  );
}
