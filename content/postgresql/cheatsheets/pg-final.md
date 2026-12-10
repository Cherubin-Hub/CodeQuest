## Final Challenges
- Top N per group: rank in a CTE with `ROW_NUMBER`/`RANK`/`DENSE_RANK() OVER (PARTITION BY ...)`, then filter `WHERE pos <= N`.
- Gap-free reports: `generate_series` calendar + `LEFT JOIN` + `COALESCE(SUM(...), 0)` + `TO_CHAR` labels.
- Running totals: `SUM(revenue) OVER (ORDER BY month)` over a CTE of monthly sums.
- Safe syncs: `BEGIN;` + `INSERT ... ON CONFLICT (key) DO UPDATE SET ... = EXCLUDED....` + `DELETE ... RETURNING` + `COMMIT;`.
