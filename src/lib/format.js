// Display helpers only. No calculations on the data.
const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

// Puts the minus sign before the rupee symbol: -₹22.6
const rupee = (value) => `${value < 0 ? "-" : ""}₹${number.format(Math.abs(value))}`;

export const formatLakhs = (value) =>
  value == null ? "Not available" : `${rupee(value)} lakh`;

export const formatRupees = (value) =>
  value == null ? "Not available" : rupee(value);

// The figure exactly as filed, e.g. "6.38 crores"
export const formatOriginal = (value, unit) => `${number.format(value)} ${unit}`;

export const formatGrowth = ({ pct, reason }) =>
  pct == null ? reason : `${pct > 0 ? "+" : ""}${pct}%`;

export const formatFY = (financialYear) => `FY ${financialYear}`;