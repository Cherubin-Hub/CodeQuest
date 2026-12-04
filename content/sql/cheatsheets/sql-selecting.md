## Choose columns
```sql
SELECT name, species FROM pets;   -- columns appear in this order
```

## Aliases with AS
```sql
SELECT model AS sneaker, price_usd AS price FROM sneakers;
```
An alias renames the result heading only; the table doesn't change.

## Calculated columns
```sql
SELECT item, price * quantity AS total FROM cafe_orders;
```
| Expression | Result |
|---|---|
| `7 + 2` | `9` |
| `7 - 2` | `5` |
| `7 * 2` | `14` |
| `7 / 2` | `3` (whole numbers drop the remainder) |
| `7 / 2.0` | `3.5` |

## DISTINCT
```sql
SELECT DISTINCT region FROM quest_log;          -- each value once
SELECT DISTINCT hero, region FROM quest_log;    -- each combination once
```

## LIMIT and OFFSET
```sql
SELECT player FROM arcade_scores LIMIT 3;           -- first 3 rows
SELECT player FROM arcade_scores LIMIT 3 OFFSET 3;  -- skip 3, then 3 more
```
`LIMIT` goes at the very end of the query.
