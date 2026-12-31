S1081 appears twice with different date formats like 29/10/2019 vs 2019-10-2 .
Noticed Mixed units across years (rupees, lakhs, and crores) — need to fixed to one unit .
S1239 (FY 2023-24) looks like a unit typo error — says 8.91 lakhs, which doesn't fit between 6.38 crores and 1124.6 lakhs .
FY 2020-21 Accounts filing is missing .
S1166 and S1171 are both for FY 2021-22 (S1171 is marked Revised, so use that instead of adding them) .
S1190 has loan repaid  dated as (Loan repaid, 2019-06-30) before S1102 (Loan registered, 2020-01-20) . 
Some rows aren't in date order (like S1130/S1131 and S1190), so sort by correct dates .
transferred data/filings.json to src/data/filings.json using prompt mkdir -p src/data src/lib && cp data/filings.json src/data/filings.json
S1081 merged: 18 timeline filings from 19 raw rows.
FY 2020-21 and FY 2025-26: explicit gap (not 0).
FY 2021-22: uses S1171 (412.9 L rev / 29.8 L profit).
FY 2023-24: S1239 kept as 8.91 (891 if crores) and flagged.
Losses clearly negative: -3.1 (2016-17) and -22.6 (2019-20).