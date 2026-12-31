// Merges rows that are identical after cleaning. Rows that share an ID
// but differ in content are all kept and flagged.
const fingerprint = ({ raw, flags, ...clean }) =>
  JSON.stringify(Object.entries(clean).sort(([a], [b]) => a.localeCompare(b)));

export function dedupe(filings) {
  const kept = [];
  const issues = [];

  for (const filing of filings) {
    const sameId = kept.filter((k) => k.id === filing.id);
    const twin = sameId.find((k) => fingerprint(k) === fingerprint(filing));

    if (twin) {
      twin.flags.push("duplicate-merged");
      issues.push({
        type: "duplicate-merged",
        ids: [filing.id],
        message: `${filing.id} appeared twice (dates written as "${twin.raw.filed}" and "${filing.raw.filed}"). Counted once.`,
      });
      continue;
    }

    const copy = { ...filing, flags: [...filing.flags] };
    if (sameId.length) {
      [...sameId, copy].forEach((f) => f.flags.push("id-conflict"));
      issues.push({
        type: "id-conflict",
        ids: [filing.id],
        message: `${filing.id} is used by filings with different content. All are kept.`,
      });
    }
    kept.push(copy);
  }

  return { filings: kept, issues };
}