---
title: Final Challenge: Monthly Revenue Report
kind: mastery
xp: 25
gems: 5
---
=== theory
Finance reports must show **every** month, including empty ones, and often a running total. You have all the tools:
- `generate_series(start, stop, INTERVAL '1 month')` for the calendar
- `DATE_TRUNC('month', ...)` to bucket rows into months
- `LEFT JOIN` + `COALESCE` for months without data
- `SUM(...) OVER (ORDER BY month)` for a running total
- `TO_CHAR(month, 'YYYY-MM')` for a tidy label

A window function can wrap an aggregate: `SUM(SUM(amount)) OVER (ORDER BY ...)` means "the running total of each month's sum". Building monthly totals in a CTE first is often easier to read.
=== task
Report revenue for **January to June 2025** from `payments`. Only `succeeded` payments count. Return one row per month:
- `month`: formatted like `2025-01`
- `revenue`: that month's total `amount` (`0` for months without payments)
- `running_total`: revenue from January up to and including that month

Order by month.
=== hint
CTE `months`: `SELECT generate_series(DATE '2025-01-01', DATE '2025-06-01', INTERVAL '1 month')::date AS m`. CTE `monthly`: `LEFT JOIN payments p ON DATE_TRUNC('month', p.paid_at)::date = m AND p.status = 'succeeded'`, with `COALESCE(SUM(p.amount), 0) AS revenue`, grouped by `m`. Finally add `SUM(revenue) OVER (ORDER BY m)`.
=== starter
-- month | revenue | running_total
=== solution
WITH months AS (
  SELECT generate_series(DATE '2025-01-01', DATE '2025-06-01', INTERVAL '1 month')::date AS m
),
monthly AS (
  SELECT months.m, COALESCE(SUM(p.amount), 0) AS revenue
  FROM months
  LEFT JOIN payments p
    ON DATE_TRUNC('month', p.paid_at)::date = months.m
   AND p.status = 'succeeded'
  GROUP BY months.m
)
SELECT TO_CHAR(m, 'YYYY-MM') AS month,
       revenue,
       SUM(revenue) OVER (ORDER BY m) AS running_total
FROM monthly
ORDER BY m;
=== setup
CREATE TABLE payments (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  amount NUMERIC(10, 2) NOT NULL,
  status TEXT NOT NULL,
  paid_at TIMESTAMPTZ NOT NULL
);
INSERT INTO payments (amount, status, paid_at) VALUES
  (120.00, 'succeeded', '2025-01-04 10:15:00+00'),
  (80.50, 'succeeded', '2025-01-28 16:40:00+00'),
  (200.00, 'failed', '2025-02-02 09:00:00+00'),
  (310.00, 'succeeded', '2025-03-11 12:00:00+00'),
  (45.25, 'refunded', '2025-03-20 08:30:00+00'),
  (99.99, 'succeeded', '2025-05-31 23:59:00+00'),
  (150.00, 'succeeded', '2025-07-01 00:05:00+00'),
  (60.00, 'succeeded', '2024-12-31 22:00:00+00');
=== tests
code | Uses generate_series | /generate_series\s*\(/i
code | Uses a window SUM for the running total | /sum\s*\([\s\S]*\)\s*over\s*\(/i
columns | Columns are month, revenue, running_total | month, revenue, running_total
result | Six months with gaps filled and a running total | SELECT * FROM (VALUES ('2025-01', 200.50, 200.50), ('2025-02', 0, 200.50), ('2025-03', 310.00, 510.50), ('2025-04', 0, 510.50), ('2025-05', 99.99, 610.49), ('2025-06', 0, 610.49)) AS t(month, revenue, running_total);
