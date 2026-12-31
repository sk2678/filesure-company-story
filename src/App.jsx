import { useMemo, useState } from "react";
import data from "./data/filings.json";
import { buildStory, AS_OF } from "./lib/buildStory.js";
import Header from "./components/Header.jsx";
import Headline from "./components/Headline.jsx";
import FinancialChart from "./components/FinancialChart.jsx";
import ChartTooltip from "./components/ChartTooltip.jsx";
import UnitToggle from "./components/UnitToggle.jsx";
import Timeline from "./components/Timeline.jsx";
import DataNotes from "./components/DataNotes.jsx";

export default function App() {
  const story = useMemo(() => buildStory(data, { asOf: AS_OF }), []);
  const [asCrores, setAsCrores] = useState(false);
  const [selected, setSelected] = useState(
    () => story.years.findLast((y) => y.status === "filed").financialYear
  );
  const year = story.years.find((y) => y.financialYear === selected);
  const chart = { years: story.years, asCrores, onSelect: setSelected };

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 text-slate-900">
      <Header story={story} />
      <Headline story={story} />
      <section className="space-y-3">
        {story.years.filter((y) => y.suspectUnit).map((y) => (
          <UnitToggle key={y.id} year={y} asCrores={asCrores} onChange={setAsCrores} />
        ))}
        <div className="grid gap-4 md:grid-cols-2">
          <FinancialChart title="Revenue" field="revenueLakhs" {...chart} />
          <FinancialChart title="Profit or loss" field="profitLakhs" {...chart} />
        </div>
        <div className="flex flex-wrap gap-1" aria-label="Choose a year">
          {story.years.map((y) => (
            <button key={y.financialYear} type="button" aria-pressed={y === year}
              onClick={() => setSelected(y.financialYear)}
              className="min-h-10 rounded-sm border border-slate-300 px-2 text-sm aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white">
              {y.financialYear}
            </button>
          ))}
        </div>
        <ChartTooltip year={year} asCrores={asCrores} />
      </section>
      <Timeline items={story.timeline} />
      <DataNotes issues={story.issues} />
    </main>
  );
}

