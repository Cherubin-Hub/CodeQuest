---
title: Comments and Many Values
kind: theory_practice
---
=== theory
**Comments** are notes for humans. The database skips them completely, so you can explain your thinking without breaking anything.

```sql
-- A line comment: everything after the two dashes is ignored
/* A block comment
   can stretch over several lines */
SELECT 'Inventory check';
```

One `SELECT` can also return **several values at once**. Separate them with commas and each one becomes its own column:

```sql
SELECT 7, 'gold coins', 2.5;
```

```
7 | 'gold coins' | 2.5
--+--------------+----
7 | gold coins   | 2.5
(1 row)
```

Numbers stay bare, text goes in single quotes, and you can mix them freely in the same row.
=== task
Write three things, in this order:
1. A line comment using `--` (any text you like).
2. A block comment using `/* ... */` (any text you like).
3. A query that selects three values in one row: the number `3`, the text `health potions` and the number `12`.
=== hint
Values go after `SELECT`, separated by commas: number, then `'text'`, then number.
=== starter
-- Your notes and query go below
=== solution
-- Packing for the dungeon
/* Three potions and
   twelve gold coins */
SELECT 3, 'health potions', 12;
=== tests
code | Has a -- line comment | /--/
code | Has a /* */ block comment | /\/\*[\s\S]*?\*\//
result | Selects 3, health potions, 12 | SELECT 3, 'health potions', 12;
