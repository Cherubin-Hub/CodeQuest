## Single value in WHERE
```sql
SELECT player, points
FROM scores
WHERE points > (SELECT AVG(points) FROM scores);
-- inner query runs first and returns one value
```

## IN with a subquery
```sql
SELECT name
FROM heroes
WHERE id IN (SELECT hero_id FROM loot WHERE rarity = 'legendary');
-- each hero appears once, however many matches
```

## NOT IN
```sql
SELECT name FROM heroes
WHERE id NOT IN (SELECT hero_id FROM loot WHERE hero_id IS NOT NULL);
-- a NULL in the list makes NOT IN match nothing
```

## Subquery in SELECT
```sql
SELECT title, seconds,
       (SELECT SUM(seconds) FROM songs) AS total
FROM songs;                      -- same value on every row
```

## Math with a subquery
```sql
SELECT title,
       ROUND(seconds * 100.0 / (SELECT SUM(seconds) FROM songs), 1) AS share
FROM songs;                      -- 100.0 avoids integer division
```

## Combine them
```sql
SELECT model, price
FROM sneakers
WHERE brand_id IN (SELECT id FROM brands WHERE country = 'Japan')
  AND price > (SELECT AVG(price) FROM sneakers);
```
