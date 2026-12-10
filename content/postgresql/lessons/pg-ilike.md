---
title: Pattern Matching with LIKE and ILIKE
kind: theory_practice
xp: 10
---
=== theory
`LIKE` matches text against a **pattern** with two wildcards:
- `%` matches any number of characters (including none)
- `_` matches exactly one character
```sql
WHERE name LIKE 'Green%'     -- starts with "Green"
WHERE name LIKE '%Tea'       -- ends with "Tea"
WHERE code LIKE 'A_1'        -- A, any one character, then 1
```
In PostgreSQL, `LIKE` is **case-sensitive**: `'Tea' LIKE 'tea'` is false. PostgreSQL adds **`ILIKE`**, the case-insensitive version:
```sql
WHERE name ILIKE '%tea%'     -- Tea, TEA, tea, Green tea...
```
Negate either with `NOT LIKE` / `NOT ILIKE`. `ILIKE` is PostgreSQL-specific; the portable way is `LOWER(name) LIKE '%tea%'`.
=== task
Customers search the shop for "tea". From `products`, return `name` and `price` for products whose name contains `tea` in **any** letter case, but leave out anything in the `accessory` category. Order by `name`.
=== hint
`WHERE name ILIKE '%tea%' AND category <> 'accessory' ORDER BY name`
=== starter
SELECT name, price
FROM products
WHERE name LIKE '%tea%'
ORDER BY name;
=== solution
SELECT name, price
FROM products
WHERE name ILIKE '%tea%' AND category <> 'accessory'
ORDER BY name;
=== setup
CREATE TABLE products (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price NUMERIC(6, 2) NOT NULL
);
INSERT INTO products (name, category, price) VALUES
  ('Green Tea', 'drink', 4.99),
  ('Earl Grey TEA', 'drink', 5.49),
  ('Teapot', 'accessory', 24.00),
  ('Steak Knife', 'kitchen', 12.00),
  ('Iced tea', 'drink', 2.99),
  ('Coffee Beans', 'drink', 11.50),
  ('Tea Towel', 'accessory', 6.00);
=== tests
code | Uses ILIKE | /\bilike\b/i
columns | Columns are name and price | name, price
result | Tea products, any case, without accessories | SELECT name, price FROM products WHERE name ILIKE '%tea%' AND category <> 'accessory' ORDER BY name;
