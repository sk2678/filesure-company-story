# MCA filings JSON data inspection

**Created:** 12/31/2026 0:31:48  
**Updated:** 12/31/2026 2:53:46  
**Exported:** 12/31/2026 21:06:33  
**Link:** [https://claude.ai/chat/1d2f4350-73f4-3a84-adf0-58b174983cd7](https://claude.ai/chat/1d2f4350-73f4-3a84-adf0-58b174983cd7)  

## User:

> 12/31/2026 0:31:49

> File: filings.json

I'm building a single page web app for a take home assignment called "A company's story." It turns a company's raw MCA filings JSON into a clear, 1-minute visual story for CAs, lawyers, and business owners.

Before we write any code, I want to inspect and review  the data properly. I read through the JSON myself and noticed a few things already—for example, financial_year is null on event filings (which makes sense for point-in-time events), and fields like capital_inr / amount_inr seem to be exact rupees without a separate unit field. I also noticed some inconsistencies across the Accounts rows and dates.

Could you do a full, careful inspection of the JSON below and list every data anomaly, duplicate, missing year, unit mismatch, suspicious jump, or timeline/date issue you find? Please don't silently assume or "fix" anything—just point out what looks wrong and why it matters for a CA reading it.

## Assistant:

> 12/31/2026 0:32:20

> Checking the loan and filing dates against each other.
>
> - Deciding whether to reread the project notes.
> - Reading memory
> - Checking the loan and filing dates against each other.
> - **Done**

Your read is right: the `null` years on event filings and the `_inr` fields are fine in themselves. There are **19 rows but 18 unique filing IDs**.

## Could badly mislead a reader

1. **S1239 (FY2023-24) has an implausible unit.** It says revenue 8.91 and profit 0.77 in *lakhs*. Taken literally, revenue falls 98.6% from ₹6.38 crore, then jumps about 126 times the next year. Crores fits far better, but that's an inference. It's like a height chart reading 6 ft, 6 *inches*, then 6 ft.

2. **FY2021-22 has two sets of accounts.** S1171 is marked "Revised": revenue goes from ₹402.9 lakh to ₹412.9 lakh, while profit drops from ₹31.5 lakh to ₹29.8 lakh. No reason is given, and it doesn't say which filing it revises. A CA would want both visible.

3. **The loan is repaid before it's registered.** Repayment (S1190) is dated 30 June 2019 and registration (S1102) 20 January 2020, 204 days later. It could be a wrong date or a different, earlier loan. With no loan or charge ID, you can't prove the two rows match, so "loan closed" isn't safe to state.

4. **There are no FY2020-21 accounts.** A line joining 2019-20 to 2021-22 would invent a smooth path, and "growth over last year" for 2021-22 can't be calculated.

5. **There are no FY2025-26 accounts.** That year ended in March 2026, so they'd normally be filed by now. The extract may be older, or the filing may be late or missing. Label 2024-25 "latest available", not "current".

## Data quality

6. **S1081 appears twice.** The only difference is the date format (`29/10/2019` vs `2019-10-29`). Count it once, but note the duplicate.

7. **Accounts use three units:** rupees (S1014), lakhs, and crores (S1204). Convert before comparing.

8. **Filing IDs and dates disagree in places.** S1129 is dated after S1130 and S1131. S1190's ID sits among 2022-23 filings but is dated 2019, which makes its date more suspect. ID order may not be a reliable rule anyway.

## Gaps and context

9. **Annual returns exist for only 3 years:** 2016-17, 2017-18 and 2022-23. Seven are absent up to 2025-26. They're normally yearly, though this may be a trimmed sample.

10. **Shareholders go from 2 to 5 with no explanation.** The 2019 allotment (15,000 shares, ₹45 lakh, so ₹300 each) might account for it, but the data doesn't name who bought them.

11. **The director swap has only filing dates.** Arvind Rao's exit and Farah Khan's entry were both filed 2 December 2020. The actual effective dates are unknown, and the same is true of other events.

12. **FY2016-17 is a part year** (incorporated 11 July 2016), so the roughly 424% jump to 2017-18 isn't like for like.

13. **S1129 was filed in January 2021**, later than the usual October. As far as I know, COVID extensions covered this, so don't flag it as late without checking.

14. **Some meanings are undefined.** `capital_inr` doesn't say authorised or paid-up, and it's only the 2016 figure. `profit` doesn't say before or after tax.

## Accounts side by side (₹ lakh)

| FY | Revenue | Profit | Caveat |
|---|---|---|---|
| 2016-17 | 18.4 | -3.1 | part year, converted from rupees |
| 2017-18 | 96.4 | 4.1 | |
| 2018-19 | 214.7 | 18.2 | duplicate row |
| 2019-20 | 198.3 | -22.6 | swing to loss |
| 2020-21 | missing | missing | |
| 2021-22 | 402.9 → 412.9 | 31.5 → 29.8 | original → revised |
| 2022-23 | 638 | 54 | converted from crores |
| 2023-24 | 8.91 as filed (891 if crores) | 0.77 (77) | unit suspect |
| 2024-25 | 1,124.6 | 102.3 | latest available |

The swing from an ₹18.2 lakh profit to a ₹22.6 lakh loss in 2019-20 looks like a real business event rather than an obvious data error. The data doesn't say why, so your story shouldn't either.

The main design decision next is how to handle doubtful values. I'd show them **as filed, with a visible flag**, and label any interpretation separately, like a margin note that never overwrites the original. Does that match how you want the story to treat them?

## User:

> 12/31/2026 1:04:23

Thanks, that covers the issues I noticed in the file too. Before writing  any code, let's plan out the structure and see how we'll handle each data problem inspected .
I want to build a clean single-page React app using Vite, Tailwind, and Recharts so a CA, lawyer, or business owner can scan it and get the company's story in under a minute.
Here's how I want the data to be  handled:
a)Convert all Accounts revenue and profit numbers to ₹ Lakhs, while still showing the original value and unit when someone hovers over a point (or in notes)Clean up all dates to YYYY-MM-DD and merge the duplicate S1081 entry.

* For FY 2021-22, use the revised filing (S1171) on the chart and note that S1166 was replaced.
* Leave FY 2020-21 as an obvious gap on the chart (don't plot it as 0).
* Don't silently fix S1239 for FY 2023-24. Show the raw number and clearly flag it as a likely unit typo (crores labeled as lakhs), maybe with a toggle so a CA can compare both views.
* Sort the timeline by the cleaned filed date, and call out that S1190 (loan repaid) is dated before S1102 (loan registered).

Can you suggest a simple folder and component structure (keeping the data-cleaning logic separate from the UI components) and briefly explain what each file will do? Hold off on writing code for now.

## Assistant:

> 12/31/2026 1:04:38

> Deciding how to present the records toggle.
>
> - Deciding how to present the records toggle.
> - Adding to memory
> - **Done**

Your rules are sound. The main principle I'd add is that cleaning never overwrites: each value keeps its original and carries a list of flags.

## Folder structure

```
src/
  data/
    filings.json        raw file, never edited
  lib/                  plain JavaScript, no React
    normalize.js        converts units to lakhs and dates to YYYY-MM-DD; keeps originals
    dedupe.js           merges identical rows such as S1081; flags same ID with different content
    checks.js           finds revisions, the suspect unit, loan date order and missing years
    buildStory.js       runs the steps above and returns what the UI needs
    format.js           formats ₹, lakhs and dates
  components/
    Header.jsx          company name, made-up data notice, period covered
    Headline.jsx        3–4 key takeaways for the 1-minute read
    FinancialChart.jsx  revenue and profit charts, gap and flags
    ChartTooltip.jsx    original value, unit and filing ID
    UnitToggle.jsx      "As filed" or "Read as crores"
    Timeline.jsx        events sorted by filed date
    DataNotes.jsx       every flag in plain words, with filing IDs
    FlagBadge.jsx       one consistent warning marker
  App.jsx               holds the toggle and lays out the page
```

Think of `lib` as the kitchen and `components` as the plates: nothing gets cooked at the table.

## How each problem shows up

| Problem | On screen |
|---|---|
| Mixed units | Lakhs on the charts, originals in the tooltip and notes |
| S1081 duplicate | Counted once, mentioned in notes |
| FY2021-22 revision | S1171 plotted, S1166 figures shown as replaced |
| FY2020-21 missing | A labelled empty slot, with no connecting line |
| S1239 unit | As filed by default, flagged, with the toggle |
| Loan dates | Both events flagged in the timeline |
| FY2025-26 missing | "Latest available: FY2024-25" |

## Choices to settle

- **Headline claims:** don't calculate growth from the suspect 2023-24 value or across the 2020-21 gap.
- **Phones:** hover is unreliable there, so flags should be visible and originals should open on tap.
- **Charts:** I'd use two small bar charts. Losses drop below zero clearly, and the missing year is obvious.
- **Timeline wording:** say "filed on", not "happened on".

With the deadline tomorrow night, I'd build in this order: cleaning logic, charts, timeline, notes, then polish.

Are you happy with "as filed" as the default for S1239? It's the more faithful choice, though the chart will show a dramatic dip that the flag has to explain at a glance.

## User:

> 12/31/2026 1:35:32

I really like that structure and the kitchen vs plates idea. All four choices make sense to me:
a)Don't calculate growth across the 2020-21 gap or from the suspect 2023-24 value.
b)Keep flags visible and let original numbers open on tap for phones.
c)Use two small bar charts (revenue and profit) so losses below zero and the missing year are easy to see.
d)Say "filed on" instead of "happened on" in the timeline.
I've set up my Vite React project with src/data/filings.json and an empty src/lib/ folder. Let's build the src/lib/ files first (normalize.js, dedupe.js, checks.js, buildStory.js, and format.js) before  touching any UI. Please keep the code clean and easy to read, and once you're done, show me a quick summary of what buildStory.js outputs so I can check the numbers against my notes please .

## Assistant:

> 12/31/2026 1:36:20

> Choosing the normalization and dedupe approach.
>
> - Choosing the normalization and dedupe approach.
> - **Done**

I’ll write the five `lib` files and run them against your JSON, so the summary comes from real output.

> Checking the plan against the earlier table for gaps.
>
> - Adding to memory
> - Write lib files and run them on the data
> - Checking the plan against the earlier table for gaps.
> - Presenting file(s)...
> - **Done**

I've written all five files and run them on your JSON. Copy them into `src/lib/`.

## What `buildStory(data)` returns

`{ company, note, asOf, years, timeline, issues }`

- **`years`:** 10 entries, FY2016-17 to FY2025-26, including the empty ones. Each filed year keeps its original values, any replaced filing and, for S1239, an `ifCrores` version.
- **`timeline`:** 18 filings (19 rows, with S1081 merged), sorted by filed date and then ID.
- **`issues`:** 6 plain-language flags, each with its filing IDs where there are any.

## Numbers to check (₹ lakh)

| FY | Filing | Revenue | Profit | Revenue growth |
|---|---|---|---|---|
| 2016-17 | S1014 | 18.4 | -3.1 | none (first year) |
| 2017-18 | S1042 | 96.4 | 4.1 | +423.9% |
| 2018-19 | S1081 | 214.7 | 18.2 | +122.7% |
| 2019-20 | S1129 | 198.3 | -22.6 | -7.6% |
| 2020-21 | none | gap | gap | none (no accounts) |
| 2021-22 | S1171 | 412.9 | 29.8 | none (previous year missing) |
| 2022-23 | S1204 | 638 | 54 | +54.5% |
| 2023-24 | S1239 | 8.91 (891 if crores) | 0.77 (77) | none (suspect unit) |
| 2024-25 | S1266 | 1,124.6 | 102.3 | none (suspect unit) |
| 2025-26 | none | gap | gap | none (no accounts) |

The six flags are the S1081 duplicate, the FY2021-22 revision, the S1239 unit, the loan date order, and missing accounts for FY2020-21 and FY2025-26.

## Check these before the UI

- **The +423.9% is misleading on its own.** FY2016-17 covers only part of a year, since the company was incorporated in July 2016. I'd keep it out of the headline or label it.
- **Some earlier findings aren't flagged yet:** missing annual returns, the shareholder jump from 2 to 5, and filing-only dates for the director change. The last is covered by your "filed on" wording.
- **Two rules are my assumptions.** A year's accounts count as expected after 30 October, and a unit is suspect when revenue is 20 times below both neighbouring years. The second can't catch an error in the first or latest year.
- **`asOf` defaults to today.** Pass a fixed date if you want the missing-year list to stay the same whenever a reviewer opens the app.

If these numbers match your notes, the charts are the next piece.

> File: [/mnt/user-data/outputs/src/lib/buildStory.js](https://claude.ai/api/organizations/38e9bd9b-1c78-46a7-9920-7e9855421649/conversations/1d2f4350-73f4-3a84-adf0-58b174983cd7/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Flib%2FbuildStory.js)

> File: [/mnt/user-data/outputs/src/lib/normalize.js](https://claude.ai/api/organizations/38e9bd9b-1c78-46a7-9920-7e9855421649/conversations/1d2f4350-73f4-3a84-adf0-58b174983cd7/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Flib%2Fnormalize.js)

> File: [/mnt/user-data/outputs/src/lib/dedupe.js](https://claude.ai/api/organizations/38e9bd9b-1c78-46a7-9920-7e9855421649/conversations/1d2f4350-73f4-3a84-adf0-58b174983cd7/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Flib%2Fdedupe.js)

> File: [/mnt/user-data/outputs/src/lib/checks.js](https://claude.ai/api/organizations/38e9bd9b-1c78-46a7-9920-7e9855421649/conversations/1d2f4350-73f4-3a84-adf0-58b174983cd7/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Flib%2Fchecks.js)

> File: [/mnt/user-data/outputs/src/lib/format.js](https://claude.ai/api/organizations/38e9bd9b-1c78-46a7-9920-7e9855421649/conversations/1d2f4350-73f4-3a84-adf0-58b174983cd7/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Flib%2Fformat.js)

## User:

> 12/31/2026 1:57:03

Acknowledge and inspect  the 4 sharp checks Claude have raised especially keeping `+423.9%` out of the headline and fixing `asOf` so the app behaves identically when a reviewer opens it—and ask it to build the UI components next:
> The numbers and flags look right against my notes. I liked those extra flags too that you inspected , so let's handle them like this:
a) I think firstly don't put the +423.9% growth in the headline since FY2016-17 is only a partial year (incorporated July 2016). Label it as a partial year if shown anywhere.
b) Pass a fixed `asOf` date so reviewers always see the same missing-year status when they open the app.
c)Keep the missing annual returns and shareholder jump (2 to 5) noted in the timeline or data notes if they aren't already.
> I've saved all five `src/lib/` files. Now let's build the UI components in `src/components/` (`Header.jsx`, `Headline.jsx`, `FinancialChart.jsx`, `ChartTooltip.jsx`, `UnitToggle.jsx`, `Timeline.jsx`, `DataNotes.jsx`, `FlagBadge.jsx`) and wire everything together in `App.jsx`. Make sure it works well on both desktop and mobile (with tap support for details/originals), and keep the design clean and easy for a CA, lawyer, or business owner to scan in under a minute.

## Assistant:

> 12/31/2026 1:58:23

> Building the chart and detail panel.
>
> - Building the chart and detail panel.
> - **Done**

I’ll first close your checks in the `lib` files, then build the components and test that the app compiles.

> Replacing the default stylesheet and App component.
>
> - Read design guidance
> - Choosing a colour palette for the output.
> - Update lib, write components, and test render
> - Replacing the default stylesheet and App component.
> - Zip the source for download
> - Adding to memory
> - Presenting file(s)...
> - **Done**

I've built all eight components and `App.jsx`, and handled your three points. The app bundles and renders in a server-side test, but **I haven't seen it in a browser**, so layout, charts and tapping still need your eyes.

**Your points**
- **Partial year:** the +423.9% isn't in the headline. FY2016-17 is labelled as a part year, and the 2017-18 detail says the growth isn't like for like.
- **Fixed date:** `AS_OF = "2026-12-31"` is now set in `buildStory.js`.
- **Returns and shareholders:** both are now in the data notes, and the 2 to 5 change is also badged in the timeline. That takes the flags from 6 to 8.

**Setup**

1. Unzip `story-src.zip` over your project. It replaces `src/App.jsx`, `lib` and `components`, and leaves your `filings.json` alone.
2. Run `npm i recharts tailwindcss @tailwindcss/vite`.
3. In `vite.config.js`, add `import tailwindcss from "@tailwindcss/vite"` and put `tailwindcss()` in `plugins`.
4. Replace everything in `src/index.css` with `@import "tailwindcss";`, then run `npm run dev`.

This assumes Tailwind v4, so skip steps 2–4 for anything you've already set up.

**Check on a narrow phone screen (about 360px)**
- The year labels and their small "gap", "part", "rev" and "⚠" markers shouldn't collide.
- Tapping a chart column, including an empty year, should update the details below. The year buttons do the same if a bar is too tiny to hit.
- The toggle should lift FY2023-24 from a sliver to 891 in revenue.

I kept the styling plain so the flags stand out. With the deadline tomorrow night, get it running and deployed first, then send me a screenshot and we'll polish what looks off.

> File: [/mnt/user-data/outputs/story-src.zip](https://claude.ai/api/organizations/38e9bd9b-1c78-46a7-9920-7e9855421649/conversations/1d2f4350-73f4-3a84-adf0-58b174983cd7/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fstory-src.zip)

> File: [/mnt/user-data/outputs/src/App.jsx](https://claude.ai/api/organizations/38e9bd9b-1c78-46a7-9920-7e9855421649/conversations/1d2f4350-73f4-3a84-adf0-58b174983cd7/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2FApp.jsx)

> File: [/mnt/user-data/outputs/src/lib/buildStory.js](https://claude.ai/api/organizations/38e9bd9b-1c78-46a7-9920-7e9855421649/conversations/1d2f4350-73f4-3a84-adf0-58b174983cd7/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Flib%2FbuildStory.js)

## User:

> 12/31/2026 2:53:35

I tested the app in Chrome on a narrow screen and most of it looks super clean , all 8 flags, the timeline badges, and the original filing details are working great. I identified and  caught 3 small bugs to fix which are following :
a)In `FinancialChart.jsx`, the bottom of the X-axis second-line markers (`part`, `gap`, `⚠`) is slightly clipped inside the chart SVG. Please increase the bottom margin / `XAxis` height so they never get cut off.
b)In `format.js`, negative rupee values render as `₹-22.6 lakh` and `₹-3.1 lakh`. Please change them to `-₹22.6 lakh` and `-₹3.1 lakh`.
c)In `DataNotes.jsx`, the heading says `Data notes (8)` but there are 9 bullets because `"Filing dates are not the dates events took effect."`is inside the list. Please move that note outside the `<ul>` as a caption or footer line so the count matches the bullets please .

## Assistant:

> 12/31/2026 2:53:46

> Checking the files and adjusting the axis height.
>
> - Checking the files and adjusting the axis height.
> - **Done**

I’ll make those three fixes and check the output.

> Ran command, presented file
>
> - Apply the three fixes and verify formatting
> - Presenting file(s)...
> - **Done**

All three are fixed. `story-fixes.zip` holds only the three changed files, so you can unzip it over your project.

- **Clipped markers:** the X-axis in `FinancialChart.jsx` now has `height={44}`, which leaves room for the second line. I cut the extra bottom margin to 4 so the bars don't shrink much.
- **Negative values:** `format.js` now gives `-₹22.6 lakh` and `-₹3.1 lakh`, which I checked by running it.
- **Note count:** the filing-dates line now sits under the list in `DataNotes.jsx`, so 8 in the heading means 8 bullets.

I haven't seen the chart fix in a browser, so refresh at the same narrow width and check that `part`, `gap` and `⚠` show fully.

> File: [/mnt/user-data/outputs/story-fixes.zip](https://claude.ai/api/organizations/38e9bd9b-1c78-46a7-9920-7e9855421649/conversations/1d2f4350-73f4-3a84-adf0-58b174983cd7/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fstory-fixes.zip)

> File: [/mnt/user-data/outputs/src/components/FinancialChart.jsx](https://claude.ai/api/organizations/38e9bd9b-1c78-46a7-9920-7e9855421649/conversations/1d2f4350-73f4-3a84-adf0-58b174983cd7/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Fcomponents%2FFinancialChart.jsx)

> File: [/mnt/user-data/outputs/src/lib/format.js](https://claude.ai/api/organizations/38e9bd9b-1c78-46a7-9920-7e9855421649/conversations/1d2f4350-73f4-3a84-adf0-58b174983cd7/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Flib%2Fformat.js)

> File: [/mnt/user-data/outputs/src/components/DataNotes.jsx](https://claude.ai/api/organizations/38e9bd9b-1c78-46a7-9920-7e9855421649/conversations/1d2f4350-73f4-3a84-adf0-58b174983cd7/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsrc%2Fcomponents%2FDataNotes.jsx)

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
