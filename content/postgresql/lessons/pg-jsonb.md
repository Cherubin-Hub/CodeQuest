---
title: JSONB Basics
kind: theory_practice
xp: 10
---
=== theory
**JSONB** stores JSON documents in a column, in a binary format PostgreSQL can search quickly. It's useful when data doesn't fit fixed columns, like event payloads or settings.
```sql
CREATE TABLE orders (id INTEGER, details JSONB);
INSERT INTO orders VALUES
  (1, '{"customer": "Ana", "total": 25.5, "status": "paid", "shipping": {"city": "Lisbon"}}');
```
Reading values:

| Expression | Returns |
|---|---|
| `details -> 'shipping'` | JSON: `{"city": "Lisbon"}` |
| `details ->> 'customer'` | **text**: `Ana` |
| `details -> 'shipping' ->> 'city'` | text: `Lisbon` (chain `->` to go deeper) |
| `(details ->> 'total')::numeric` | `25.5` as a number, ready for math |
| `details ? 'status'` | true if the key exists |
| `details @> '{"status": "paid"}'` | true if the document **contains** this JSON |

Remember: `->` keeps JSON, `->>` gives text. Comparisons and math need text or a cast, so you'll mostly use `->>`.

Build JSON in a query with `jsonb_build_object('name', name, 'price', price)`.
=== task
`orders.details` is JSONB. Return the **paid** orders with:
- `id`
- `customer`: the `customer` value as text
- `city`: the nested `shipping` → `city` value as text
- `total`: the `total` value as a `numeric`

Use `@>` to filter on `"status": "paid"`. Order by `total`, highest first.
=== hint
`details ->> 'customer'`, `details -> 'shipping' ->> 'city'`, `(details ->> 'total')::numeric`, and `WHERE details @> '{"status": "paid"}'`.
=== starter
SELECT id, details
FROM orders
ORDER BY id;
=== solution
SELECT id,
       details ->> 'customer' AS customer,
       details -> 'shipping' ->> 'city' AS city,
       (details ->> 'total')::numeric AS total
FROM orders
WHERE details @> '{"status": "paid"}'
ORDER BY total DESC;
=== setup
CREATE TABLE orders (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  details JSONB NOT NULL
);
INSERT INTO orders (details) VALUES
  ('{"customer": "Ana", "total": 25.5, "status": "paid", "shipping": {"city": "Lisbon"}}'),
  ('{"customer": "Ben", "total": 120, "status": "pending", "shipping": {"city": "Porto"}}'),
  ('{"customer": "Cleo", "total": 74.25, "status": "paid", "shipping": {"city": "Madrid"}}'),
  ('{"customer": "Dev", "total": 9.99, "status": "paid", "shipping": {"city": "Lisbon"}}'),
  ('{"customer": "Eli", "total": 300, "status": "refunded", "shipping": {"city": "Faro"}}');
=== tests
code | Filters with @> | /@>/
code | Uses ->> to read text | /->>/
columns | Columns are id, customer, city, total | id, customer, city, total
result | Paid orders, biggest first | SELECT * FROM (VALUES (3, 'Cleo', 'Madrid', 74.25), (1, 'Ana', 'Lisbon', 25.5), (4, 'Dev', 'Lisbon', 9.99)) AS t(id, customer, city, total);
