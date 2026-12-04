---
title: Table Aliases
kind: theory_practice
---
=== theory
Writing `orders.customer` and `drinks.price` over and over is a lot of typing. Give each table a short nickname, an **alias**, right after its name:

```sql
SELECT o.customer, d.name
FROM orders AS o
JOIN drinks AS d ON o.drink_id = d.id;
```

Now `o` means `orders` and `d` means `drinks` everywhere in the query. The `AS` is optional for tables (`FROM orders o` works too), but it reads nicely.

Aliases mix happily with everything you already know, like calculated columns and column aliases:

```sql
SELECT o.customer, o.cups * d.price AS cost
FROM orders AS o
JOIN drinks AS d ON o.drink_id = d.id;
```

Short aliases keep join queries tidy, especially once three or more tables show up.
=== task
Join `orders` (alias `o`) with `drinks` (alias `d`). Show three columns in this order: the `customer`, the drink's `name`, and the cost of the order (`cups` times `price`) named `cost`. Sort by the order's `id`.
=== hint
`FROM orders AS o JOIN drinks AS d ON o.drink_id = d.id`, then select `o.customer, d.name, o.cups * d.price AS cost` and `ORDER BY o.id`.
=== starter
-- Use the aliases o and d
=== solution
SELECT o.customer, d.name, o.cups * d.price AS cost
FROM orders AS o
JOIN drinks AS d ON o.drink_id = d.id
ORDER BY o.id;
=== setup
CREATE TABLE drinks (id INTEGER PRIMARY KEY, name TEXT, price REAL);
INSERT INTO drinks (id, name, price) VALUES
  (1, 'Flat White', 3.5),
  (2, 'Matcha Latte', 4.0),
  (3, 'Hot Cocoa', 3.0);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT, drink_id INTEGER, cups INTEGER);
INSERT INTO orders (id, customer, drink_id, cups) VALUES
  (1, 'Ines', 2, 1),
  (2, 'Theo', 1, 2),
  (3, 'Ruby', 3, 3),
  (4, 'Ines', 1, 1),
  (5, 'Omar', 2, 2);
=== tests
code | Uses the short aliases o and d | /\b[od]\.\w+/i
columns | Last column is named cost | customer, name, cost
result | Customer, drink and cost per order | SELECT o.customer, d.name, o.cups * d.price AS cost FROM orders AS o JOIN drinks AS d ON o.drink_id = d.id ORDER BY o.id;
