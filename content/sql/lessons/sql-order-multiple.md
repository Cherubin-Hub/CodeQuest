---
title: Sorting by Several Columns
kind: theory_practice
---
=== theory
What if two rows tie on the sort column? You can add a second column, separated by a comma, to break the tie. Each column gets its own direction:

```sql
SELECT category, item, price
FROM cafe_menu
ORDER BY category, price DESC;
```

SQL sorts by `category` first (A to Z). Only rows with the **same** category are then sorted by `price`, highest first:

```
category | item          | price
---------+---------------+------
Bakery   | Berry Tart    | 4.5
Bakery   | Cinnamon Roll | 3.9
Bakery   | Croissant     | 3.2
Brunch   | Avocado Toast | 8.9
...
```

Think of it like a phone book: sort by last name, and only when last names match, look at the first name. You can keep adding columns if you need even more tie-breakers.
=== task
Using the `cafe_menu` table, show `category`, `item` and `price` (in that order). Sort by `category` from A to Z, and within each category by `price` from **lowest** to highest.
=== hint
`ORDER BY category, price` (both ascending).
=== starter
-- Menu grouped by category, cheapest first inside each one
=== solution
SELECT category, item, price
FROM cafe_menu
ORDER BY category, price;
=== setup
CREATE TABLE cafe_menu (id INTEGER PRIMARY KEY, item TEXT, category TEXT, price REAL);
INSERT INTO cafe_menu (item, category, price) VALUES
  ('Iced Matcha', 'Drinks', 5.2),
  ('Croissant', 'Bakery', 3.2),
  ('Berry Tart', 'Bakery', 4.5),
  ('Flat White', 'Drinks', 3.8),
  ('Avocado Toast', 'Brunch', 8.9),
  ('Cinnamon Roll', 'Bakery', 3.9),
  ('Hot Cocoa', 'Drinks', 3.4),
  ('Pancake Stack', 'Brunch', 7.5);
=== tests
code | Sorts by two columns | /order\s+by\s+category\s*(asc\s*)?,\s*price/i
result | Sorted by category, then price | SELECT category, item, price FROM cafe_menu ORDER BY category, price;
columns | Shows category, item and price | category, item, price
