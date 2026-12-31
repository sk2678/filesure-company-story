// Cleans one filing at a time. The untouched original stays in `raw`.
const LAKHS_PER_UNIT = { rupees: 1 / 100000, lakhs: 1, crores: 100 };

// Removes floating point noise such as 637.9999999
export const round = (n) => Math.round(n * 100000) / 100000;

export function toLakhs(value, unit) {
  if (!(unit in LAKHS_PER_UNIT)) throw new Error(`Unknown unit: ${unit}`);
  return round(value * LAKHS_PER_UNIT[unit]);
}

// Accepts YYYY-MM-DD or DD/MM/YYYY and returns YYYY-MM-DD
export function normalizeDate(text) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!match) throw new Error(`Unknown date format: ${text}`);
  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
}

export function normalizeFiling(raw) {
  const filing = { ...raw, filed: normalizeDate(raw.filed), raw, flags: [] };
  if (raw.form === "Accounts") {
    filing.revenueLakhs = toLakhs(raw.revenue, raw.unit);
    filing.profitLakhs = toLakhs(raw.profit, raw.unit);
  }
  return filing;
}