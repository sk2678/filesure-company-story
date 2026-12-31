# FileSure — Company Story (Tarangini Packaging Private Limited)

A responsive, audit-ready web app that turns raw MCA-style company filings into a clear story a CA, lawyer, or business owner can understand in under a minute. Built as a take-home project for FileSure.

## What it does
- **Headline summary:** Highlights the latest accounts (`FY 2024-25`: revenue `₹1,124.6 lakh`, profit `₹102.3 lakh`), loss years (`FY 2016-17` part year and `FY 2019-20`), and key data flags upfront. Partial-year growth (`FY 2016-17`) is intentionally kept out of the headline so it doesn't mislead the reader.
- **Revenue and Profit/Loss charts:** Two separate Recharts bar charts covering `FY 2016-17` to `FY 2025-26`, with losses clearly below zero, missing years shown as gaps, and clear X-axis markers (`part`, `gap`, `rev`, `⚠`).
- **Interactive unit toggle:** Lets the reader switch `FY 2023-24` (`S1239`) between **"As filed"** and **"Read as crores"**, clearly labelled as an interpretation rather than the filed figure.
- **Filing timeline:** Uses `"Filed on"` dates throughout, highlights anomalies with badges (`Duplicate merged`, `Replaced`, `Revised`, `Check dates`, `Shareholders changed`, `Check unit`), and expands on tap/click to show the original filing text.
- **Mobile-first design:** Verified in both Chrome DevTools responsive mode and on a physical phone.

## Data quality issues found (8)
1. **Duplicate merged:** `S1081` appeared twice (written as `"29/10/2019"` and `"2019-10-29"`). Counted once.
2. **Revised filing:** `FY 2021-22` — `S1171` replaces `S1166`.
3. **Suspect unit error:** `FY 2023-24` (`S1239`) says lakhs, but figures look like crores. Shown as filed, with an optional `"Read as crores"` toggle.
4. **Loan date order:** `S1190` (loan repaid, filed `2019-06-30`) is dated before `S1102` (loan registered, filed `2020-01-20`).
5. **Missing annual returns:** No annual return in this file for `FY2018-19`, `FY2019-20`, `FY2020-21`, `FY2021-22`, `FY2023-24`, `FY2024-25`, `FY2025-26`.
6. **Shareholder jump:** Went from `2` (`FY2017-18` return) to `5` (`FY2022-23` return) with no filing saying who joined or when (`S1043`, `S1205`).
7. **Missing accounts:** `FY 2020-21` has no accounts in this file.
8. **Missing accounts:** `FY 2025-26` has no accounts in this file.

## Key decisions
- **Fixed reference date:** `AS_OF = "2026-12-31"` so missing-year checks are consistent regardless of when the app is opened.
- **Separated logic from UI ("kitchen vs. plates"):** Data normalization, deduplication, anomaly checks, and formatting live in `src/lib/`; React components in `src/components/` only render the story.
- **No silent fixes:** Every anomaly is surfaced clearly to the reader rather than altered silently.

## Bugs caught and fixed during review
1. **Clipped X-axis markers (`src/components/FinancialChart.jsx`):** Increased `XAxis` height to `44` so second-line markers (`part`, `gap`, `rev`, `⚠`) are never cut off on narrow screens.
2. **Negative rupee sign order (`src/lib/format.js`):** Fixed formatting so losses display as `-₹3.1 lakh` and `-₹22.6 lakh` instead of putting the minus sign after `₹`.
3. **Data notes count mismatch (`src/components/DataNotes.jsx`):** Moved `"Filing dates are not the dates events took effect."` outside the bullet list so `Data notes (8)` contains exactly 8 bullets.

## Project structure
- `src/lib/` — `normalize.js`, `dedupe.js`, `checks.js`, `buildStory.js`, `format.js`
- `src/components/` — UI components for header, summary, charts, year selector, timeline, and data notes
- `ai-chats/` — Markdown exports of the AI conversations used for this project

## Run locally
```bash
npm install
npm run dev
```

## AI Chats
I used a two-stage AI workflow—**Gemini** for initial planning, data cross-checking, and review, and **Claude** for the deep JSON audit, architecture, build, and bug fixes—verifying the outputs myself in the browser before finalizing.
- **Claude (data audit, architecture, build & bug fixes):** [View shared chat](https://claude.ai/share/346c3acf-c8a3-4a4f-904c-f649acc5a3cb) (`ai-chats/claude-build-chat.md`)
- **Gemini (planning, data cross-check & testing review):** `ai-chats/gemini-task-chat.md` *(College Workspace account restricts public share links; full unedited export included.)*