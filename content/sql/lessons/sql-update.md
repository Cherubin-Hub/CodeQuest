---
title: Updating Rows
kind: theory_practice
---
=== theory
Data changes all the time: a plant grows, a price goes up. `UPDATE` changes values in rows that already exist:

```sql
UPDATE robots
SET battery = 100, status = 'ready'
WHERE name = 'Bolt';
```

- `SET` lists the new values; separate several with commas.
- `WHERE` picks which rows change, exactly like in a `SELECT`.
- A new value can use the old one: `SET battery = battery - 10`.

**Watch out:** without `WHERE`, *every* row is updated. `UPDATE robots SET battery = 0;` drains every robot at once! A handy trick is to write the `WHERE` part first, or test it with a `SELECT ... WHERE ...` to check which rows it matches.
=== task
In the `garden` table, the plant named `Fern` has just grown and been watered. Update **only** that row so that:

- `height_cm` becomes `35`
- `watered` becomes `'yes'`
=== hint
`UPDATE garden SET height_cm = 35, watered = 'yes' WHERE name = 'Fern';`
=== starter
-- Update the Fern row

SELECT * FROM garden;
=== solution
UPDATE garden
SET height_cm = 35, watered = 'yes'
WHERE name = 'Fern';

SELECT * FROM garden;
=== setup
CREATE TABLE garden (id INTEGER PRIMARY KEY, name TEXT, height_cm INTEGER, watered TEXT);
INSERT INTO garden (name, height_cm, watered) VALUES
  ('Basil', 18, 'no'),
  ('Fern', 30, 'no'),
  ('Cactus', 12, 'no'),
  ('Sunflower', 90, 'yes');
=== tests
code | Uses UPDATE with WHERE | /update\s+garden[\s\S]*\bwhere\b/i
expr | Fern is 35 cm and watered | SELECT height_cm = 35 AND watered = 'yes' FROM garden WHERE name = 'Fern'
expr | The other plants are unchanged | SELECT COUNT(*) = 3 FROM garden WHERE (name = 'Basil' AND height_cm = 18 AND watered = 'no') OR (name = 'Cactus' AND height_cm = 12 AND watered = 'no') OR (name = 'Sunflower' AND height_cm = 90 AND watered = 'yes')
expr | Still four plants | SELECT COUNT(*) = 4 FROM garden
