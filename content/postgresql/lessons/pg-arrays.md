---
title: Arrays
kind: theory_practice
xp: 10
---
=== theory
A PostgreSQL column can hold an **array** of values. Add `[]` to any type:
```sql
CREATE TABLE recipes (
  name TEXT,
  tags TEXT[]
);
INSERT INTO recipes VALUES ('Pancakes', ARRAY['breakfast', 'sweet']);
INSERT INTO recipes VALUES ('Salad', '{vegan,quick}');   -- array literal syntax
```
Working with arrays:

| Expression | Meaning |
|---|---|
| `tags[1]` | first element (arrays start at **1**) |
| `'vegan' = ANY(tags)` | true if any element equals `'vegan'` |
| `tags @> ARRAY['vegan', 'quick']` | `tags` contains all of these |
| `tags && ARRAY['vegan', 'sweet']` | `tags` shares at least one element (overlap) |
| `cardinality(tags)` | number of elements |
| `array_append(tags, 'new')` | a new array with an element added |
| `unnest(tags)` | expands an array into one row per element |
| `array_agg(col)` | the reverse: collects values into an array |

Arrays are handy for small lists like tags or phone numbers. If you need to query or link the items a lot, a separate table is usually the better design.
=== task
1. Find the recipes tagged `vegan`. Return `name`, `first_tag` (the first tag) and `tag_count` (how many tags), ordered by `name`.
2. Then, in a second query, list every **distinct tag** used by any recipe as a column `tag`, sorted alphabetically.
=== hint
Query 1: `WHERE 'vegan' = ANY(tags)`, `tags[1] AS first_tag`, `cardinality(tags) AS tag_count`. Query 2: `SELECT DISTINCT unnest(tags) AS tag FROM recipes ORDER BY tag;`
=== starter
SELECT name, tags
FROM recipes
ORDER BY name;
=== solution
SELECT name, tags[1] AS first_tag, cardinality(tags) AS tag_count
FROM recipes
WHERE 'vegan' = ANY(tags)
ORDER BY name;

SELECT DISTINCT unnest(tags) AS tag
FROM recipes
ORDER BY tag;
=== setup
CREATE TABLE recipes (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  tags TEXT[] NOT NULL
);
INSERT INTO recipes (name, tags) VALUES
  ('Pancakes', ARRAY['breakfast', 'sweet']),
  ('Lentil Soup', ARRAY['vegan', 'soup', 'winter']),
  ('Guacamole', ARRAY['quick', 'vegan']),
  ('Omelette', ARRAY['breakfast', 'quick']),
  ('Chili', ARRAY['spicy', 'vegan', 'winter', 'batch']);
=== tests
includes | First query finds the vegan recipes with first tag and count | name        | first_tag | tag_count\n------------+-----------+----------\nChili       | spicy     | 4\nGuacamole   | quick     | 2\nLentil Soup | vegan     | 3\n(3 rows)
columns | Second query returns a tag column | tag
result | Second query lists each tag once, sorted | SELECT DISTINCT unnest(tags) AS tag FROM recipes ORDER BY tag;
