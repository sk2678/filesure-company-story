import { formatLakhs } from "../lib/format.js";

export default function Headline({ story }) {
  const filed = story.years.filter((y) => y.status === "filed");
  const latest = filed.at(-1);
  const losses = filed.filter((y) => y.profitLakhs < 0);
  const missing = story.years.filter((y) => y.status === "missing");
  const suspect = filed.filter((y) => y.suspectUnit);
  const items = [
    [`Latest accounts, FY ${latest.financialYear}`,
      `Revenue ${formatLakhs(latest.revenueLakhs)}, ${latest.profitLakhs < 0 ? "loss" : "profit"} ${formatLakhs(Math.abs(latest.profitLakhs))}.`],
    ["Losses",
      losses.length
        ? `${losses.length} of ${filed.length} filed years: ${losses.map((y) => `FY ${y.financialYear}${y.partYear ? " (part year)" : ""}`).join(", ")}.`
        : "None in the filed years."],
    ["Check before relying",
      [missing.length && `No accounts for ${missing.map((y) => `FY ${y.financialYear}`).join(" and ")}.`,
        suspect.length && `Unit looks wrong in FY ${suspect.map((y) => y.financialYear).join(", ")}.`,
        story.timeline.some((t) => t.flags.includes("loan-date-order")) && "Loan repayment is dated before registration."]
        .filter(Boolean).join(" ") || "No major flags."],
  ];
  return (
    <dl className="divide-y divide-slate-300">
      {items.map(([term, text]) => (
        <div key={term} className="grid gap-1 py-3 sm:grid-cols-[14rem_1fr]">
          <dt className="text-slate-600">{term}</dt>
          <dd className="text-lg font-medium">{text}</dd>
        </div>
      ))}
    </dl>
  );
}
