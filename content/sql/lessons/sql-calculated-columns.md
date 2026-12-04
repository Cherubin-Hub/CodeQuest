---
title: Calculated Columns
kind: theory_practice
---
=== theory
A column in your result doesn't have to exist in the table. You can **calculate** it with `+`, `-`, `*` and `/`, and the math runs once for every row:

```sql
SELECT item, price + 1 AS price_with_tip FROM cafe_orders;
```

Without an alias, the heading would be the whole expression (`price + 1`), so naming it with `AS` is a good habit.

Watch out for **division**. When both numbers are whole numbers, SQLite drops the remainder:

| Expression | Result |
|---|---|
| `7 / 2` | `3` |
| `7 / 2.0` | `3.5` |
| `7 * 2` | `14` |

Add `.0` to one side whenever you need the decimal part. This lesson's table is `cafe_orders`, where `price` is the price of one item.
=== task
From `cafe_orders`, show three columns in this order: `item`, `quantity`, and the cost of the whole order (`price` times `quantity`) named `total`.
=== hint
Multiply with `*`, then add `AS total` after the expression.
=== starter
-- Show item, quantity and total
SELECT item, quantity FROM cafe_orders;
=== solution
SELECT item, quantity, price * quantity AS total
FROM cafe_orders;
=== setup
CREATE TABLE cafe_orders (id INTEGER PRIMARY KEY, item TEXT, price INTEGER, quantity INTEGER);
INSERT INTO cafe_orders (item, price, quantity) VALUES
  ('Latte', 4, 2),
  ('Croissant', 3, 3),
  ('Matcha', 5, 1),
  ('Bagel', 2, 4),
  ('Hot Cocoa', 4, 3);
=== tests
code | Multiplies with * | /\*/
result | Totals are correct | SELECT item, quantity, price * quantity FROM cafe_orders;
columns | Columns are item, quantity, total | item, quantity, total
