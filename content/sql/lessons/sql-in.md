---
title: Lists with IN
kind: theory_practice
---
=== theory
Checking one column against several values with `OR` gets long fast:

```sql
WHERE city = 'Lisbon' OR city = 'Oslo' OR city = 'Kyoto'
```

**`IN`** lets you write the list once, inside parentheses:

```sql
SELECT parcel_id, city
FROM deliveries
WHERE city IN ('Lisbon', 'Oslo', 'Kyoto');
```

A row is kept if its value matches **any** item in the list. The list can hold numbers too: `WHERE kg IN (1, 5, 10)`.

Add `NOT` to get the opposite, every row whose value is **not** in the list:

```sql
WHERE city NOT IN ('Lisbon', 'Oslo')
```

Today you're sorting parcels in the `deliveries` table.
=== task
From `deliveries`, show `parcel_id`, `city` and `kg` (in that order) for parcels going to `Nairobi`, `Lima` or `Seoul`. Use `IN`.
=== hint
`WHERE city IN ('Nairobi', 'Lima', 'Seoul')`
=== starter
-- Parcels for Nairobi, Lima or Seoul
SELECT parcel_id, city, kg FROM deliveries;
=== solution
SELECT parcel_id, city, kg
FROM deliveries
WHERE city IN ('Nairobi', 'Lima', 'Seoul');
=== setup
CREATE TABLE deliveries (parcel_id INTEGER PRIMARY KEY, city TEXT, kg INTEGER, courier TEXT);
INSERT INTO deliveries (parcel_id, city, kg, courier) VALUES
  (101, 'Lima', 3, 'Zip'),
  (102, 'Oslo', 12, 'Dash'),
  (103, 'Seoul', 1, 'Zip'),
  (104, 'Cairo', 7, 'Bolt'),
  (105, 'Nairobi', 5, 'Dash'),
  (106, 'Lima', 9, 'Bolt'),
  (107, 'Montreal', 2, 'Zip');
=== tests
code | Uses IN with a list | /\bin\s*\(/i
result | Shows parcels for the three cities | SELECT parcel_id, city, kg FROM deliveries WHERE city IN ('Nairobi', 'Lima', 'Seoul');
columns | Columns are parcel_id, city, kg | parcel_id, city, kg
