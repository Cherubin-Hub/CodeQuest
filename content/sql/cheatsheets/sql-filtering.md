## WHERE
```sql
SELECT * FROM loot WHERE rarity = 'epic';
```
Order of clauses: `SELECT` → `FROM` → `WHERE` → `LIMIT`.

## Comparison operators
| Operator | Meaning |
|---|---|
| `=` | equal to |
| `<>` or `!=` | not equal to |
| `<` / `>` | less / greater than |
| `<=` / `>=` | at most / at least |

Text compares alphabetically: `WHERE title < 'M'`.

## AND, OR, NOT
```sql
WHERE guild = 'Ember' AND level > 10   -- both true
WHERE class = 'Mage' OR class = 'Bard' -- either true
WHERE NOT class = 'Rogue'              -- flips the condition
WHERE (class = 'Mage' OR class = 'Bard') AND level >= 10
```
`AND` runs before `OR`, so use parentheses when mixing them.

## BETWEEN (inclusive)
```sql
WHERE calories BETWEEN 250 AND 400      -- 250 and 400 both count
WHERE calories NOT BETWEEN 250 AND 400
```
Smaller value first.

## IN
```sql
WHERE city IN ('Lima', 'Oslo', 'Seoul')
WHERE kg NOT IN (1, 5, 10)
```
