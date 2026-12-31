// Runs the pipeline and returns everything the UI needs.
import { normalizeFiling, round } from "./normalize.js";
import { dedupe } from "./dedupe.js";
import {
  findRevisions,
  findSuspectUnits,
  findLoanDateOrder,
  expectedYears,
} from "./checks.js";

const figures = (f) => ({
  id: f.id,
  filed: f.filed,
  revenueLakhs: f.revenueLakhs,
  profitLakhs: f.profitLakhs,
  original: { revenue: f.raw.revenue, profit: f.raw.profit, unit: f.raw.unit },
});

// Growth needs the year immediately before, and neither figure can be suspect
function revenueGrowth(year, previous) {
  if (year.status !== "filed") return { pct: null, reason: "No accounts" };
  if (!previous) return { pct: null, reason: "First year" };
  if (previous.status !== "filed") return { pct: null, reason: "Previous year missing" };
  if (year.suspectUnit || previous.suspectUnit) return { pct: null, reason: "Suspect unit" };
  const pct = ((year.revenueLakhs - previous.revenueLakhs) / previous.revenueLakhs) * 100;
  return { pct: Math.round(pct * 10) / 10, reason: null };
}

// Fixed so every reviewer sees the same missing years
export const AS_OF = "2026-12-31";

export function buildStory(data, { asOf = AS_OF } = {}) {
  const { filings, issues } = dedupe(data.filings.map(normalizeFiling));
  const flag = (filing, type, message, ids = [filing.id]) => {
    filing.flags.push(type);
    issues.push({ type, ids, message });
  };

  const accountYears = findRevisions(filings);
  const suspects = new Set(findSuspectUnits(accountYears).map((y) => y.financialYear));

  accountYears.forEach(({ financialYear, current, replaced }) => {
    if (replaced.length) {
      const old = replaced.map((f) => f.id);
      replaced.forEach((f) => f.flags.push("replaced"));
      flag(current, "revision",
        `FY${financialYear}: ${current.id} replaces ${old.join(", ")}.`,
        [current.id, ...old]);
    }
    if (suspects.has(financialYear)) {
      flag(current, "suspect-unit",
        `FY${financialYear}: ${current.id} says lakhs, but the figures look like crores. Shown as filed.`);
    }
  });

  findLoanDateOrder(filings).forEach(({ repaid, registered }) => {
    const message = `${repaid.id} (loan repaid, filed ${repaid.filed}) is dated before ${registered.id} (loan registered, filed ${registered.filed}).`;
    flag(repaid, "loan-date-order", message, [repaid.id, registered.id]);
    registered.flags.push("loan-date-order");
  });

  const fyList = expectedYears(accountYears, asOf);
  const returns = filings
    .filter((f) => f.form === "Annual return")
    .sort((a, b) => a.financial_year.localeCompare(b.financial_year));
  const noReturn = fyList.filter((fy) => !returns.some((r) => r.financial_year === fy));
  if (noReturn.length) {
    issues.push({ type: "missing-return", ids: [],
      message: `No annual return in this file for ${noReturn.map((fy) => `FY${fy}`).join(", ")}.` });
  }
  returns.slice(1).forEach((r, i) => {
    const before = returns[i];
    if (r.shareholders !== before.shareholders) {
      flag(r, "shareholder-change",
        `Shareholders went from ${before.shareholders} (FY${before.financial_year} return) to ${r.shareholders} (FY${r.financial_year} return). The file does not say who joined or when.`,
        [before.id, r.id]);
    }
  });

  // The first year is partial if incorporation was filed after it began
  const born = filings.find((f) => f.form === "Incorporation")?.filed;

  const years = fyList.map((financialYear) => {
    const found = accountYears.find((y) => y.financialYear === financialYear);
    if (!found) {
      issues.push({ type: "missing-year", ids: [], message: `FY${financialYear}: no accounts in this file.` });
      return { financialYear, status: "missing", revenueLakhs: null, profitLakhs: null };
    }
    const { current, replaced } = found;
    const suspectUnit = suspects.has(financialYear);
    return {
      financialYear,
      status: "filed",
      partYear: Boolean(born) && born > `${financialYear.slice(0, 4)}-04-01`,
      ...figures(current),
      replaced: replaced.map(figures),
      suspectUnit,
      ifCrores: suspectUnit
        ? { revenueLakhs: round(current.revenueLakhs * 100), profitLakhs: round(current.profitLakhs * 100) }
        : null,
    };
  });

  years.forEach((year, i) => {
    year.revenueGrowth = revenueGrowth(year, years[i - 1]);
    year.growthFromPartYear = Boolean(years[i - 1]?.partYear);
  });

  const timeline = filings
    .sort((a, b) => a.filed.localeCompare(b.filed) || a.id.localeCompare(b.id))
    .map(({ raw, ...filing }) => ({ ...filing, originalFiled: raw.filed }));

  return { company: data.company, note: data.note, asOf, years, timeline, issues };
}