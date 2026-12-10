## Aggregations
- `SUM`, `AVERAGE`, `MIN`, `MAX` take one column and ignore BLANKs.
- `COUNTROWS(table)` counts rows; `COUNT(col)` counts non-blank values; `DISTINCTCOUNT(col)` counts different values.
- Aggregations over zero rows return **BLANK**; visuals hide rows where every measure is BLANK.
- `DIVIDE(n, d [, alternate])` returns BLANK (or the alternate) instead of an error when `d` is 0 or BLANK.
- Check and create blanks with `ISBLANK(x)` and `BLANK()`.
- Ratios are measures: `Margin % = DIVIDE([Gross Profit], [Total Sales])`.
