---
title: Data Types
kind: theory_practice
---
=== theory
Every column has a **type** that says what kind of value it is meant to hold. SQLite has five storage types:

| Type | Holds | Example |
|---|---|---|
| `INTEGER` | whole numbers | `3`, `-12` |
| `REAL` | numbers with decimals | `4.50` |
| `TEXT` | words and characters | `'Latte'` |
| `BLOB` | raw bytes (images, files) | rarely typed by hand |
| `NULL` | "no value" | `NULL` |

`NULL` isn't a type you write after a column name; it's the special empty value any column can hold.

```sql
CREATE TABLE drinks (
  name TEXT,
  size_ml INTEGER,
  price REAL
);
```

SQLite is famously relaxed: it will usually let you put text into an `INTEGER` column without complaining. Still, picking the right type documents your intent and makes sorting and maths behave the way you expect. Prices with cents? `REAL`. Counts of things? `INTEGER`.
=== task
A café needs a menu. Create a table named `menu_items` with these columns, in this order:

1. `name`: `TEXT`
2. `price`: `REAL`
3. `stock`: `INTEGER`
4. `notes`: `TEXT`
=== hint
Prices have decimals, so `price REAL`. Stock counts whole items, so `stock INTEGER`.
=== starter
-- Create the menu_items table
=== solution
CREATE TABLE menu_items (
  name TEXT,
  price REAL,
  stock INTEGER,
  notes TEXT
);

SELECT * FROM menu_items;
=== tests
expr | The menu_items table exists | SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = 'menu_items'
expr | Columns are name, price, stock, notes in that order | SELECT group_concat(name, ',') = 'name,price,stock,notes' FROM (SELECT name FROM pragma_table_info('menu_items') ORDER BY cid)
expr | price is REAL | SELECT COUNT(*) FROM pragma_table_info('menu_items') WHERE name = 'price' AND type = 'REAL'
expr | stock is INTEGER | SELECT COUNT(*) FROM pragma_table_info('menu_items') WHERE name = 'stock' AND type = 'INTEGER'
expr | name and notes are TEXT | SELECT COUNT(*) = 2 FROM pragma_table_info('menu_items') WHERE name IN ('name', 'notes') AND type = 'TEXT'
