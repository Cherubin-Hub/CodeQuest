## ORDER BY
```sql
SELECT name, best_lap
FROM racers
ORDER BY best_lap;          -- smallest first
```
Ascending (`ASC`) is the default: small to big, A to Z.

## DESC
```sql
SELECT player, score
FROM high_scores
ORDER BY score DESC;        -- biggest first
```
Works on text too: `ORDER BY player DESC` is Z to A.

## Several sort columns
```sql
SELECT category, item, price
FROM cafe_menu
ORDER BY category, price DESC;
```
Sorts by `category` first; rows with the same category are then sorted by `price`. Each column gets its own direction.

## Top-N
```sql
SELECT model, price
FROM sneakers
WHERE stock > 0
ORDER BY price DESC
LIMIT 3;
```
Sort first, then `LIMIT` keeps the first rows.

## Clause order
`SELECT` → `FROM` → `WHERE` → `ORDER BY` → `LIMIT`

## Common mistakes
- Putting `ORDER BY` before `WHERE`
- Expecting a "natural" order without `ORDER BY`: always sort when order matters
- `DESC` only applies to the column right before it
