## LIKE with %
```sql
SELECT name FROM plants
WHERE name LIKE '%Fern';     -- ends with Fern
```
`%` = any number of characters (even none).
- `'Gold%'` starts with Gold
- `'%Fern'` ends with Fern
- `'%leaf%'` contains leaf anywhere

## LIKE with _
```sql
SELECT code FROM arcade_machines
WHERE code LIKE 'B__';       -- B + exactly 2 characters
```
`_` = exactly one character. Mix them: `'_1%'` = any char, then 1, then anything.

SQLite's `LIKE` ignores upper/lower case for plain letters.

## NULL
```sql
SELECT name FROM shelter_pets
WHERE adopter IS NULL;       -- no value

SELECT name FROM shelter_pets
WHERE adopter IS NOT NULL;   -- has a value
```
NULL means "no value". It is not 0 and not `''`.

## COALESCE / IFNULL
```sql
SELECT title, COALESCE(featuring, 'Solo') AS featuring
FROM playlist;
```
Returns the first value that isn't NULL. `IFNULL(a, b)` does the same for two values. Only the result changes, not the table.

## Common mistakes
- `WHERE col = NULL` never matches: use `IS NULL`
- Forgetting the quotes around the pattern: `LIKE '%Fern'`
- Forgetting `AS` after `COALESCE(...)`: the column gets named after the whole expression
