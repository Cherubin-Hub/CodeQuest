## The tables
```sql
-- students (id, name, year)
-- courses  (id, title, teacher)
-- grades   (id, student_id, course_id, score)
```

## Swap ids for names
```sql
SELECT s.name, g.score
FROM grades AS g
JOIN students AS s ON g.student_id = s.id;
```

## Add a second join
```sql
SELECT s.name, c.title, g.score
FROM grades AS g
JOIN students AS s ON g.student_id = s.id
JOIN courses AS c ON g.course_id = c.id;
```

## Filter and sort joined rows
```sql
-- ...joins...
WHERE g.score >= 80
ORDER BY g.score DESC;
```

## Average per student
```sql
SELECT s.name, ROUND(AVG(g.score), 1) AS avg_score
FROM grades AS g
JOIN students AS s ON g.student_id = s.id
GROUP BY s.id                    -- id keeps same-named students apart
ORDER BY avg_score DESC;
```

## Beat the overall average
```sql
-- ...GROUP BY s.id
HAVING AVG(g.score) > (SELECT AVG(score) FROM grades)
-- HAVING filters groups; goes before ORDER BY
```

## Clause order
```sql
SELECT ... FROM ... JOIN ... ON ...
WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT ...;
```
