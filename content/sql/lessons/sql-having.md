---
title: Filtering Groups with HAVING
kind: theory_practice
---
=== theory
`WHERE` filters **rows** before they're grouped, so it can't look at aggregate results. To filter **groups** after they're built, use `HAVING`:

```sql
SELECT drink, COUNT(*) AS orders
FROM cafe_orders
WHERE size <> 'small'
GROUP BY drink
HAVING COUNT(*) >= 3;
```

Step by step:

1. `WHERE` throws away the small drinks.
2. `GROUP BY` makes one group per drink.
3. `HAVING` keeps only groups with at least 3 orders.

| | `WHERE` | `HAVING` |
|---|---|---|
| Filters | single rows | whole groups |
| Runs | before grouping | after grouping |
| Can use `COUNT`, `SUM`... | no | yes |

The full clause order is `SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT`.
=== task
The `smoothie_orders` table lists a juice bar's orders. Ignore refunded orders (`refunded = 1`). Then, for each `flavor` that was ordered **at least 3 times**, show:

1. `flavor`
2. the number of orders, named `orders`
3. the total amount earned (`price` added up), named `revenue`

Sort by `revenue` from highest to lowest.
=== hint
`WHERE refunded = 0`, then `GROUP BY flavor`, then `HAVING COUNT(*) >= 3`, then `ORDER BY revenue DESC`.
=== starter
-- Popular smoothies only
SELECT flavor, COUNT(*) AS orders, SUM(price) AS revenue
FROM smoothie_orders
GROUP BY flavor;
=== solution
SELECT flavor,
       COUNT(*) AS orders,
       SUM(price) AS revenue
FROM smoothie_orders
WHERE refunded = 0
GROUP BY flavor
HAVING COUNT(*) >= 3
ORDER BY revenue DESC;
=== setup
CREATE TABLE smoothie_orders (id INTEGER PRIMARY KEY, flavor TEXT, price REAL, refunded INTEGER);
INSERT INTO smoothie_orders (flavor, price, refunded) VALUES
  ('Mango Tango', 6.5, 0),
  ('Berry Blast', 5.0, 0),
  ('Green Machine', 7.0, 0),
  ('Mango Tango', 6.5, 0),
  ('Berry Blast', 5.0, 1),
  ('Choco Banana', 6.0, 0),
  ('Green Machine', 7.0, 0),
  ('Berry Blast', 5.0, 0),
  ('Mango Tango', 6.5, 0),
  ('Green Machine', 7.0, 1),
  ('Berry Blast', 5.0, 0);
=== tests
code | Uses HAVING | /\bhaving\b/i
code | Uses WHERE to drop refunds | /\bwhere\b/i
result | Shows only popular flavors, best earner first | SELECT flavor, COUNT(*), SUM(price) AS r FROM smoothie_orders WHERE refunded = 0 GROUP BY flavor HAVING COUNT(*) >= 3 ORDER BY r DESC;
columns | Names the columns flavor, orders, revenue | flavor, orders, revenue
