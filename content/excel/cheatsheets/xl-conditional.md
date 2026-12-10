## Conditional Counting and Summing
- `COUNTIF(range, criteria)`, `SUMIF(range, criteria, [sum_range])`, `AVERAGEIF(...)`.
- Criteria: `"Done"`, `"<>Done"`, `">=5"`, wildcards `"A*"`, `"*report*"`, `"?at"`; from a cell `">"&G1`.
- Multiple conditions (all must match): `SUMIFS(sum_range, r1, c1, r2, c2)`, `COUNTIFS`, `AVERAGEIFS`, `MAXIFS`, `MINIFS`; the sum range comes first.
- Dates: `">="&DATE(2024,2,15)`.
- Summary tables: lock data ranges (`$B$2:$B$9`) before filling, and add a check total.
