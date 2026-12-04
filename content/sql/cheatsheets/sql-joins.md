## Foreign keys
```sql
-- pets.owner_id stores an owners.id
CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, owner_id INTEGER);
SELECT name FROM pets WHERE owner_id = 2;   -- follow a link by hand
```

## INNER JOIN
```sql
SELECT heroes.name, guilds.name
FROM heroes
INNER JOIN guilds ON heroes.guild_id = guilds.id;
-- only rows with a match; JOIN = INNER JOIN
```

## Table aliases
```sql
SELECT o.customer, d.name, o.cups * d.price AS cost
FROM orders AS o                 -- AS is optional: orders o
JOIN drinks AS d ON o.drink_id = d.id;
```

## LEFT JOIN
```sql
SELECT p.name, s.game
FROM players AS p
LEFT JOIN scores AS s ON s.player_id = p.id;
-- every player; no match -> NULL columns
```

## Find missing matches
```sql
SELECT p.name
FROM players AS p
LEFT JOIN scores AS s ON s.player_id = p.id
WHERE s.id IS NULL;              -- players with no scores
```

## Three tables
```sql
SELECT a.name, q.title
FROM completions AS c
JOIN adventurers AS a ON c.adventurer_id = a.id
JOIN quests AS q ON c.quest_id = q.id;
```

## Joins + GROUP BY
```sql
SELECT p.name, COUNT(v.id) AS visits   -- COUNT(col) skips NULL -> 0
FROM pets AS p
LEFT JOIN visits AS v ON v.pet_id = p.id
GROUP BY p.id;
```
