## Text and Dates
- `LEFT`, `RIGHT`, `MID(text, start, n)`, `LEN`, `FIND` (case-sensitive), `SEARCH` (ignores case, wildcards).
- First word: `=LEFT(A2, FIND(" ", A2)-1)`; text results become numbers with `VALUE(...)`.
- Clean: `TRIM`, `PROPER`, `UPPER`, `LOWER`, `SUBSTITUTE(text, old, new)`. Join: `&`, `CONCAT`, `TEXTJOIN(", ", TRUE, range)`.
- `TEXT(x, "$#,##0.00")`, `"0.0%"`, `"000"`, `"mmm d, yyyy"`, `"dddd"`; the result is text.
- Dates are serial numbers (1/1/2024 = 45292): `=B2+30`, `=D2-B2`, `DATE`, `YEAR`, `MONTH`, `DAY`, `EDATE`, `EOMONTH`, `TODAY()`.
