---
title: psql and the System Catalog
kind: theory_practice
xp: 10
---
=== theory
On a real machine you usually talk to PostgreSQL with **psql**, its command-line client:
```
psql -U postgres -d shop
```
Inside psql you can type SQL, plus **meta-commands** that start with a backslash. psql itself handles these, not the server:

| Meta-command | What it does |
|---|---|
| `\l` | list databases |
| `\c shop` | connect to the `shop` database |
| `\dt` | list tables |
| `\d books` | describe the `books` table |
| `\?` / `\q` | help / quit |

Meta-commands are psql shortcuts, so they don't work in this playground (or in app code). Under the hood they just query PostgreSQL's **catalog**, which you can query with plain SQL. The standard `information_schema` views work in any SQL database:
```sql
-- Like \dt: tables in the public schema
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public';

-- Like \d books: columns and types
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'books'
ORDER BY ordinal_position;
```
`ordinal_position` is the column's position in the table (1, 2, 3...), so ordering by it lists the columns in the order they were defined.
=== task
The database has a `books` table. Do what `\d books` would show you: list its `column_name` and `data_type` from `information_schema.columns`, in the table's column order.
=== hint
Filter `information_schema.columns` with `WHERE table_name = 'books'` and finish with `ORDER BY ordinal_position`.
=== starter
-- \d books doesn't work here. Query the catalog instead.
=== solution
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'books'
ORDER BY ordinal_position;
=== setup
CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  pages INTEGER,
  price NUMERIC(6, 2),
  in_stock BOOLEAN DEFAULT true,
  published DATE
);
INSERT INTO books VALUES
  (1, 'The Hobbit', 310, 12.99, true, '1937-09-21'),
  (2, 'Dune', 412, 9.50, false, '1965-08-01');
=== tests
code | Queries information_schema.columns | /information_schema\s*\.\s*columns/i
nocode | Doesn't use a psql meta-command | /\\d/
columns | Columns are column_name and data_type | column_name, data_type
result | Lists the books columns in order | SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'books' ORDER BY ordinal_position;
