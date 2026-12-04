## Full SELECT shape
```sql
SELECT p.username, COUNT(*) AS matches, SUM(m.points) AS total
FROM players AS p
JOIN matches AS m ON m.player_id = p.id
WHERE m.points > 0
GROUP BY p.id, p.username
HAVING COUNT(*) >= 2
ORDER BY total DESC, p.username
LIMIT 3;
```
Runs roughly as: `FROM`/`JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`.

## Leaderboards and ties
```sql
ORDER BY total DESC, username   -- second column breaks ties
LIMIT 3                         -- top 3 only
```

## Reports by month
```sql
SELECT month, ROUND(SUM(units * unit_price), 2) AS revenue
FROM sales
WHERE status = 'paid'                     -- drop rows first
GROUP BY month
HAVING SUM(units * unit_price) >= 100     -- then drop groups
ORDER BY month;
```
Months stored as `'2026-03'` text sort correctly as text.

## Cleaning data
```sql
UPDATE members SET name = TRIM(name), email = LOWER(TRIM(email));
UPDATE members SET level = 1 WHERE level IS NULL;
DELETE FROM members WHERE email IS NULL;
```
Clean values **before** comparing them for duplicates.

## Removing duplicates (keep lowest id)
```sql
DELETE FROM members
WHERE id NOT IN (SELECT MIN(id) FROM members GROUP BY email);
```

## Safety checklist
- `UPDATE` / `DELETE` without `WHERE` changes **every** row.
- Run a `SELECT` with the same `WHERE` first to preview what you'll change.
- Use `IS NULL`, never `= NULL`.
- Use `LEFT JOIN ... WHERE right.id IS NULL` to find rows with no match.
