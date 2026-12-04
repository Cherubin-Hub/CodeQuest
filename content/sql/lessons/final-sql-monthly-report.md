---
title: Final: Monthly Report
kind: mastery
xp: 40
gems: 10
---
=== theory
You run a small online sticker shop, and it's time for the monthly sales report. Every order is in the `sales` table:

- `month` is stored as text like `'2026-03'` (year, then month), so sorting it alphabetically also sorts it by date.
- `units` is how many stickers were bought and `unit_price` is the price of one.
- `status` is either `'paid'` or `'refunded'`. Refunded orders earned nothing, so they must not count.

The orders were typed in out of order, so the rows are jumbled. Your report should only show the months that were worth celebrating. Think about which filter belongs in `WHERE` and which belongs in `HAVING`!
=== task
Write one query that shows, for each `month`:

1. `month`
2. the number of paid orders, named `orders`
3. the total units sold in paid orders, named `units`
4. the money earned from paid orders (`units * unit_price`, added up), rounded to 2 decimals, named `revenue`

Only include months where that revenue is **at least 100**. Sort by `month` from earliest to latest.
=== hint
`WHERE status = 'paid'`, `GROUP BY month`, `HAVING SUM(units * unit_price) >= 100`, `ORDER BY month`.
=== starter
-- Build the monthly sales report
=== solution
SELECT month,
       COUNT(*) AS orders,
       SUM(units) AS units,
       ROUND(SUM(units * unit_price), 2) AS revenue
FROM sales
WHERE status = 'paid'
GROUP BY month
HAVING SUM(units * unit_price) >= 100
ORDER BY month;
=== setup
CREATE TABLE sales (id INTEGER PRIMARY KEY, month TEXT, product TEXT, units INTEGER, unit_price REAL, status TEXT);
INSERT INTO sales (month, product, units, unit_price, status) VALUES
  ('2026-02', 'Holo Dragon', 4, 3.5, 'paid'),
  ('2026-01', 'Cat Pack', 10, 2.25, 'paid'),
  ('2026-03', 'Holo Dragon', 20, 3.5, 'paid'),
  ('2026-01', 'Galaxy Set', 12, 6.0, 'paid'),
  ('2026-02', 'Cat Pack', 5, 2.25, 'refunded'),
  ('2026-04', 'Cat Pack', 30, 2.25, 'paid'),
  ('2026-03', 'Galaxy Set', 8, 6.0, 'paid'),
  ('2026-01', 'Holo Dragon', 3, 3.5, 'refunded'),
  ('2026-02', 'Galaxy Set', 6, 6.0, 'paid'),
  ('2026-04', 'Holo Dragon', 10, 3.5, 'refunded'),
  ('2026-01', 'Cat Pack', 8, 2.25, 'paid'),
  ('2026-03', 'Cat Pack', 4, 2.25, 'paid'),
  ('2026-04', 'Galaxy Set', 7, 6.0, 'paid');
=== tests
code | Uses GROUP BY month | /group\s+by\s+month/i
code | Uses HAVING | /\bhaving\b/i
result | Shows the right months and totals | SELECT month, COUNT(*), SUM(units), ROUND(SUM(units * unit_price), 2) FROM sales WHERE status = 'paid' GROUP BY month HAVING SUM(units * unit_price) >= 100 ORDER BY month;
columns | Names the columns month, orders, units, revenue | month, orders, units, revenue
