import { formatLakhs, formatRupees, formatOriginal } from "../lib/format.js";
import FlagBadge from "./FlagBadge.jsx";

function summary(f) {
  switch (f.form) {
    case "Incorporation": return `Directors ${f.directors.join(" and ")}; capital ${formatRupees(f.capital_inr)}`;
    case "Accounts": return `FY ${f.financial_year}: revenue ${formatLakhs(f.revenueLakhs)}, profit ${formatLakhs(f.profitLakhs)}`;
    case "Annual return": return `FY ${f.financial_year}: ${f.shareholders} shareholders`;
    case "Share allotment": return `${f.shares.toLocaleString("en-IN")} shares, ${formatRupees(f.raised_inr)} raised`;
    case "Loan registered":
    case "Loan repaid": return `${f.lender}, ${formatRupees(f.amount_inr)}`;
    default: return f.name ?? "";
  }
}

export default function Timeline({ items }) {
  return (
    <section>
      <h2 className="mb-2 text-xl font-semibold">Filing timeline</h2>
      <ol className="border-l-2 border-slate-300">
        {items.map((f) => (
          <li key={`${f.id}-${f.filed}-${f.form}`} className="pl-3">
            <details className="border-b border-slate-200 py-2">
              <summary className="cursor-pointer">
                <span className="text-sm text-slate-600">Filed on {f.filed}</span>{" "}
                <strong>{f.form}</strong>{" "}
                {f.flags.map((flag) => <FlagBadge key={flag} type={flag} />)}
                <span className="block text-sm">{summary(f)}</span>
              </summary>
              <p className="mt-1 text-sm text-slate-600">
                Filing {f.id}. Date as written: {f.originalFiled}.
                {f.form === "Accounts" && ` Revenue ${formatOriginal(f.revenue, f.unit)}, profit ${formatOriginal(f.profit, f.unit)}.`}
              </p>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}
