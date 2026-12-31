// Each check reads cleaned filings and reports what it finds. None edits a figure.
const startYear = (fy) => Number(fy.slice(0, 4));
export const toFY = (year) => `${year}-${String((year + 1) % 100).padStart(2, "0")}`;

// One entry per financial year: the latest filing wins, earlier ones are kept
export function findRevisions(filings) {
  const byYear = new Map();
  filings
    .filter((f) => f.form === "Accounts")
    .sort((a, b) => a.filed.localeCompare(b.filed))
    .forEach((f) => {
      const list = byYear.get(f.financial_year) ?? [];
      byYear.set(f.financial_year, [...list, f]);
    });

  return [...byYear.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([financialYear, list]) => ({
      financialYear,
      current: list.at(-1),
      replaced: list.slice(0, -1),
    }));
}

// Suspect: revenue is 20x below BOTH neighbouring years, and reading the
// number as crores (x100) would bring it back in line with them.
export function findSuspectUnits(years) {
  return years.filter(({ financialYear, current }, i) => {
    const prev = years[i - 1];
    const next = years[i + 1];
    if (!prev || !next || current.unit !== "lakhs") return false;
    const y = startYear(financialYear);
    if (startYear(prev.financialYear) !== y - 1 || startYear(next.financialYear) !== y + 1) return false;

    const around = [prev.current.revenueLakhs, next.current.revenueLakhs];
    const value = current.revenueLakhs;
    const asCrores = value * 100;
    return (
      value * 20 < Math.min(...around) &&
      asCrores >= Math.min(...around) / 2 &&
      asCrores <= Math.max(...around) * 2
    );
  });
}

// Loans are matched on lender and amount only, as the data has no loan ID
export function findLoanDateOrder(filings) {
  const registered = filings.filter((f) => f.form === "Loan registered");
  return filings
    .filter((f) => f.form === "Loan repaid")
    .flatMap((repaid) => {
      const match = registered.find(
        (r) => r.lender === repaid.lender && r.amount_inr === repaid.amount_inr
      );
      return match && repaid.filed < match.filed ? [{ repaid, registered: match }] : [];
    });
}

// Years from the first accounts up to the last year that should be filed by asOf.
// Assumption: a year ending 31 March is normally filed by about 30 October.
export function expectedYears(years, asOf) {
  if (!years.length) return [];
  const [year, month, day] = asOf.split("-").map(Number);
  const lastDue = month > 10 || (month === 10 && day > 30) ? year - 1 : year - 2;
  const first = startYear(years[0].financialYear);
  const last = Math.max(lastDue, startYear(years.at(-1).financialYear));
  return Array.from({ length: last - first + 1 }, (_, i) => toFY(first + i));
}