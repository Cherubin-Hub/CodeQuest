---
title: Final Challenge: Warehouse Inventory Sync
kind: mastery
xp: 25
gems: 5
---
=== theory
Every night the warehouse system sends a stock file, and your job is to sync it into the database **safely**:
- Wrap the whole sync in a **transaction**, so a failure halfway never leaves half-updated stock.
- Use **`ON CONFLICT ... DO UPDATE`** to update known products and insert new ones in one statement.
- Use **`DELETE ... RETURNING`** to remove discontinued items and report exactly what was removed.

Remember that `EXCLUDED` is the incoming row, and a `WHERE` on `DO UPDATE` can skip rows that didn't change:
```sql
ON CONFLICT (sku) DO UPDATE
SET qty = EXCLUDED.qty
WHERE stock.qty IS DISTINCT FROM EXCLUDED.qty;
```
=== task
Sync tonight's file into `stock` inside **one transaction** (`BEGIN` ... `COMMIT`):
1. Upsert these rows: (`APL-1`, 40), (`BAN-2`, 0), (`KIW-7`, 25). Existing SKUs get the new `qty` **and** `synced` set to `true`. New SKUs are inserted with `synced = true`.
2. Delete every product marked `discontinued` whose `qty` is now `0`, returning the deleted `sku`s.
3. Commit.

Finally, run `SELECT sku, qty, synced FROM stock ORDER BY sku;`
=== hint
`INSERT INTO stock (sku, qty, synced) VALUES ('APL-1', 40, true), ... ON CONFLICT (sku) DO UPDATE SET qty = EXCLUDED.qty, synced = true;` then `DELETE FROM stock WHERE discontinued AND qty = 0 RETURNING sku;`
=== starter
BEGIN;

-- 1. upsert the three rows
-- 2. delete discontinued products with no stock, RETURNING sku

COMMIT;

SELECT sku, qty, synced FROM stock ORDER BY sku;
=== solution
BEGIN;

INSERT INTO stock (sku, qty, synced)
VALUES ('APL-1', 40, true), ('BAN-2', 0, true), ('KIW-7', 25, true)
ON CONFLICT (sku) DO UPDATE
SET qty = EXCLUDED.qty, synced = true;

DELETE FROM stock
WHERE discontinued AND qty = 0
RETURNING sku;

COMMIT;

SELECT sku, qty, synced FROM stock ORDER BY sku;
=== setup
CREATE TABLE stock (
  sku TEXT PRIMARY KEY,
  qty INTEGER NOT NULL CHECK (qty >= 0),
  discontinued BOOLEAN NOT NULL DEFAULT false,
  synced BOOLEAN NOT NULL DEFAULT false
);
INSERT INTO stock (sku, qty, discontinued) VALUES
  ('APL-1', 12, false),
  ('BAN-2', 5, true),
  ('CHR-3', 0, true),
  ('DAT-4', 8, false),
  ('FIG-5', 3, true);
=== tests
code | Uses a transaction | /\bbegin\b[\s\S]*\bcommit\b/i
code | Uses ON CONFLICT ... DO UPDATE | /on\s+conflict\s*\(\s*sku\s*\)\s*do\s+update/i
code | Uses DELETE ... RETURNING | /delete[\s\S]*returning/i
includes | The delete reports BAN-2 | BAN-2
includes | The delete reports CHR-3 | CHR-3
expr | No transaction was left open | SELECT now() = statement_timestamp()
result | Final stock after the sync | SELECT * FROM (VALUES ('APL-1', 40, true), ('DAT-4', 8, false), ('FIG-5', 3, false), ('KIW-7', 25, true)) AS t(sku, qty, synced);
