export default function Header({ story }) {
  const { years, company, note, asOf } = story;
  return (
    <header className="border-b-2 border-slate-800 pb-3">
      <h1 className="text-2xl font-semibold sm:text-3xl">{company}</h1>
      <p className="text-sm text-slate-600">
        A company’s story, FY {years[0].financialYear} to FY {years.at(-1).financialYear}, as of {asOf}
      </p>
      <p className="text-sm text-amber-800">{note}</p>
    </header>
  );
}
