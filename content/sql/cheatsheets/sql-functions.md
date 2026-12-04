## Text functions
| Function | Example | Result |
|---|---|---|
| `UPPER(x)` | `UPPER('mochi')` | `MOCHI` |
| `LOWER(x)` | `LOWER('BISCUIT')` | `biscuit` |
| `LENGTH(x)` | `LENGTH('Pip')` | `3` |
| `TRIM(x)` | `TRIM('  Fox  ')` | `Fox` |
| `SUBSTR(x, start, count)` | `SUBSTR('ZPH-1001', 1, 3)` | `ZPH` |
| `SUBSTR(x, start)` | `SUBSTR('ZPH-1001', 5)` | `1001` |
| `REPLACE(x, find, swap)` | `REPLACE('sky_blue', '_', ' ')` | `sky blue` |

Positions in `SUBSTR` start at **1**.

## Gluing text with ||
```sql
SELECT name || ' the ' || title AS badge   -- Tova the Brave
FROM adventurers;
SELECT 'Lv ' || level FROM adventurers;    -- numbers become text
```
Spaces only appear if you add them: `'a' || 'b'` is `ab`.

## Nesting
```sql
UPPER(TRIM(title))     -- innermost runs first: trim, then capitals
```

## Numbers
```sql
ROUND(3.14159, 2)      -- 3.14
ROUND(2.6)             -- 3.0
ABS(-7)                -- 7
ABS(a - b)             -- distance between a and b
450 / 1000             -- 0   (whole numbers: integer division)
450 / 1000.0           -- 0.45
```

## CASE
```sql
SELECT name,
       CASE
         WHEN score >= 9000 THEN 'Gold'
         WHEN score >= 5000 THEN 'Silver'
         ELSE 'Bronze'
       END AS medal
FROM arcade_scores;
```
- The **first** true `WHEN` wins, so put the strictest test first.
- No `ELSE` and no match gives `NULL`.
- Don't forget `END`, and name the column with `AS`.

Functions only change what the query shows, never the stored data.
