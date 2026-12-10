## Time Intelligence
- Needs a **date table**: one row per day, no gaps, related to the fact date, **marked as a date table**.
- Build one with `CALENDAR(start, end)` plus columns like `YEAR(...)`, `FORMAT([Date], "mmm")`, `"Q" & QUARTER(...)`.
- `TOTALYTD([Total Sales], 'Date'[Date])` = `CALCULATE([Total Sales], DATESYTD('Date'[Date]))`; also QTD and MTD.
- Prior year: `SAMEPERIODLASTYEAR('Date'[Date])` or `DATEADD('Date'[Date], -1, YEAR)`; `YoY % = DIVIDE([Sales] - [PY], [PY])`.
- Monthly: `PREVIOUSMONTH`, `DATEADD(..., -1, MONTH)`, `DATESINPERIOD('Date'[Date], MAX('Date'[Date]), -3, MONTH)`.
- Always pass the date table's column, not the fact table's date column.
