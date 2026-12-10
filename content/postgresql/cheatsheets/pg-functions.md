## CASE, Functions, and Casts
- `CASE WHEN cond THEN a WHEN cond2 THEN b ELSE c END`: the first true branch wins, and no `ELSE` gives NULL.
- Conditional counts: `COUNT(*) FILTER (WHERE cond)` or `COUNT(CASE WHEN cond THEN 1 END)`.
- Text: `UPPER`, `LOWER`, `INITCAP`, `TRIM`, `LENGTH`, `LEFT`/`RIGHT`, `SUBSTRING(s FROM i FOR n)`, `REPLACE`, `SPLIT_PART(s, '@', 2)`, `||`, `CONCAT`.
- Dates: `d2 - d1` gives days, `d + 7` adds days, `INTERVAL '1 month'`, `EXTRACT(YEAR FROM d)`, `DATE_TRUNC('month', ts)`, `TO_CHAR(d, 'YYYY-MM')`.
- Casts: `'42'::int`, `ts::date`, `7::numeric / 2`, or standard `CAST(x AS type)`.
- `generate_series(1, 5)` or `generate_series(d1, d2, INTERVAL '1 day')` makes rows. `LEFT JOIN` data onto it to fill gaps.
- Use fixed date literals (`DATE '2025-06-01'`) instead of `CURRENT_DATE` when results must not change.
