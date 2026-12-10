---
title: Upserts with ON CONFLICT
kind: theory_practice
xp: 10
---
=== theory
"Insert it, or update it if it already exists" is called an **upsert**. Inserting a duplicate key normally fails. `ON CONFLICT` tells PostgreSQL what to do instead:
```sql
-- Ignore duplicates
INSERT INTO inventory (sku, qty) VALUES ('A1', 5)
ON CONFLICT (sku) DO NOTHING;

-- Or update the existing row
INSERT INTO inventory (sku, qty) VALUES ('A1', 5)
ON CONFLICT (sku) DO UPDATE SET qty = inventory.qty + EXCLUDED.qty;
```
- `ON CONFLICT (sku)` names the column(s) of a `PRIMARY KEY` or `UNIQUE` constraint that might clash.
- Inside `DO UPDATE`, `EXCLUDED` is the row you **tried** to insert, and the table name (`inventory`) is the row already stored.
- Rows without a conflict are inserted normally, so one statement can insert some rows and update others.

The whole operation is **atomic**: even with many users at once, you never get a duplicate or a lost update. Doing a `SELECT` and then deciding can't promise that.
=== task
A delivery arrived. In **one** statement, add these quantities to `inventory`: `A1` +5, `C3` +2, `Z9` +3. Existing items must have their `qty` **increased** and `updated` set to `true`. New items are inserted with `updated` left at its default.

Then `SELECT sku, qty, updated FROM inventory ORDER BY sku;`
=== hint
`ON CONFLICT (sku) DO UPDATE SET qty = inventory.qty + EXCLUDED.qty, updated = true`
=== starter
INSERT INTO inventory (sku, qty) VALUES ('A1', 5), ('C3', 2), ('Z9', 3);

SELECT sku, qty, updated FROM inventory ORDER BY sku;
=== solution
INSERT INTO inventory (sku, qty)
VALUES ('A1', 5), ('C3', 2), ('Z9', 3)
ON CONFLICT (sku) DO UPDATE
SET qty = inventory.qty + EXCLUDED.qty,
    updated = true;

SELECT sku, qty, updated FROM inventory ORDER BY sku;
=== setup
CREATE TABLE inventory (
  sku TEXT PRIMARY KEY,
  qty INTEGER NOT NULL CHECK (qty >= 0),
  updated BOOLEAN NOT NULL DEFAULT false
);
INSERT INTO inventory (sku, qty) VALUES ('A1', 10), ('B2', 4), ('C3', 0);
=== tests
code | Uses ON CONFLICT ... DO UPDATE | /on\s+conflict\s*\(\s*sku\s*\)\s*do\s+update/i
code | Uses EXCLUDED | /\bexcluded\s*\./i
result | Stock levels after the delivery | SELECT * FROM (VALUES ('A1', 15, true), ('B2', 4, false), ('C3', 2, true), ('Z9', 3, false)) AS t(sku, qty, updated);
