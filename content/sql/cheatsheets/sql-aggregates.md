## Aggregate functions
| Function | Gives | NULLs |
|---|---|---|
| `COUNT(*)` | number of rows | counted |
| `COUNT(col)` | rows where `col` has a value | skipped |
| `SUM(col)` | total | skipped |
| `AVG(col)` | average (always a decimal) | skipped |
| `MIN(col)` / `MAX(col)` | smallest / largest | skipped |

```sql
SELECT COUNT(*) AS songs,
       SUM(seconds) AS total,
       ROUND(AVG(seconds), 1) AS average,
       MAX(seconds) - MIN(seconds) AS spread
FROM playlist;
```
Without `GROUP BY`, aggregates return **one row** for the whole table.

## GROUP BY
```sql
SELECT hero, COUNT(*) AS items, SUM(gold_value) AS total_gold
FROM loot
GROUP BY hero
ORDER BY total_gold DESC;
```
One result row per group. Every selected column should be in `GROUP BY` or inside an aggregate.

## WHERE vs HAVING
```sql
SELECT flavor, COUNT(*) AS orders
FROM smoothie_orders
WHERE refunded = 0          -- filters rows, before grouping
GROUP BY flavor
HAVING COUNT(*) >= 3;       -- filters groups, after grouping
```
| | `WHERE` | `HAVING` |
|---|---|---|
| Filters | rows | groups |
| Can use `COUNT`, `SUM`... | no | yes |

## Clause order
```
SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT ...
```

## Watch out
- `SELECT name, MAX(price)` doesn't reliably give the matching name. Use `ORDER BY price DESC LIMIT 1` to find the top row.
- `AVG` of `4` and `5` is `4.5`; of `4` and `4` it's `4.0`.
