import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const marker = (y) =>
  y.status === "missing" ? "gap" : y.suspectUnit ? "⚠" : y.partYear ? "part" : y.replaced.length ? "rev" : "";

export default function FinancialChart({ title, field, years, asCrores, onSelect }) {
  const data = years.map((y) => ({
    ...y,
    value: asCrores && y.ifCrores ? y.ifCrores[field] : y[field],
  }));
  const pick = (state) => {
    const year = data[Number(state?.activeTooltipIndex ?? NaN)];
    if (year) onSelect(year.financialYear);
  };
  const Tick = ({ x, y, payload }) => (
    <text x={x} y={y + 10} textAnchor="middle" fontSize={10} fill="#334155">
      {payload.value.slice(2)}
      <tspan x={x} dy={13} fill="#92400e">{marker(data[payload.index])}</tspan>
    </text>
  );
  return (
    <figure>
      <figcaption className="font-semibold">{title} (₹ lakh)</figcaption>
      <ResponsiveContainer width="100%" height={230}>
        <BarChart data={data} onClick={pick} onMouseMove={pick} margin={{ top: 8, right: 0, left: 0, bottom: 4 }}>
          <XAxis dataKey="financialYear" height={44} interval={0} tick={<Tick />} tickLine={false} />
          <YAxis width={40} tick={{ fontSize: 11 }} />
          <Tooltip content={() => null} />
          <ReferenceLine y={0} stroke="#0f172a" />
          <Bar dataKey="value" isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.financialYear}
                fill={d.suspectUnit ? "#f59e0b" : d.value < 0 ? "#b42318" : "#1f6f5c"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </figure>
  );
}
