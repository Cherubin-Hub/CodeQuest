---
title: Recap: Changing Data
kind: mastery
---
=== theory
You now have the full toolkit for changing data:

- `INSERT INTO t (cols) VALUES (...), (...);` adds one or more rows.
- `UPDATE t SET col = value WHERE ...;` changes existing rows.
- `DELETE FROM t WHERE ...;` removes rows.

Always double-check the `WHERE` on `UPDATE` and `DELETE`: leaving it out touches every row. Let's run a busy morning at the café.
=== task
Work on the `cafe_orders` table (see the **Tables** tab), in this order:

1. Add two new orders in **one** `INSERT`, filling `customer`, `drink` and `status`:
   - `Juno`, `Matcha Latte`, `waiting`
   - `Oskar`, `Hot Chocolate`, `waiting`
2. Mark **Pia**'s order as served: set its `status` to `'served'`.
3. Delete every order whose `status` is `'cancelled'`.
=== hint
One `INSERT ... VALUES (...), (...);`, then `UPDATE ... WHERE customer = 'Pia';`, then `DELETE ... WHERE status = 'cancelled';`.
=== starter
-- 1. Two new orders

-- 2. Pia's order is served

-- 3. Remove cancelled orders

SELECT * FROM cafe_orders;
=== solution
INSERT INTO cafe_orders (customer, drink, status)
VALUES
  ('Juno', 'Matcha Latte', 'waiting'),
  ('Oskar', 'Hot Chocolate', 'waiting');

UPDATE cafe_orders
SET status = 'served'
WHERE customer = 'Pia';

DELETE FROM cafe_orders
WHERE status = 'cancelled';

SELECT * FROM cafe_orders;
=== setup
CREATE TABLE cafe_orders (id INTEGER PRIMARY KEY, customer TEXT, drink TEXT, status TEXT);
INSERT INTO cafe_orders (customer, drink, status) VALUES
  ('Pia', 'Flat White', 'waiting'),
  ('Theo', 'Chai', 'cancelled'),
  ('Rina', 'Espresso', 'served'),
  ('Max', 'Iced Tea', 'waiting'),
  ('Lou', 'Mocha', 'cancelled');
=== tests
code | Adds both orders in one VALUES list | /values\s*\([^;]*\)\s*,\s*\(/i
expr | Juno and Oskar's orders are waiting | SELECT COUNT(*) = 2 FROM cafe_orders WHERE (customer = 'Juno' AND drink = 'Matcha Latte' AND status = 'waiting') OR (customer = 'Oskar' AND drink = 'Hot Chocolate' AND status = 'waiting')
expr | Pia's order is served and Max is still waiting | SELECT (SELECT status FROM cafe_orders WHERE customer = 'Pia') = 'served' AND (SELECT status FROM cafe_orders WHERE customer = 'Max') = 'waiting'
expr | No cancelled orders remain | SELECT COUNT(*) = 0 FROM cafe_orders WHERE status = 'cancelled'
expr | Five orders are left | SELECT COUNT(*) = 5 FROM cafe_orders
