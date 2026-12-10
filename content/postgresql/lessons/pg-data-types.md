---
title: CREATE TABLE and Data Types
kind: theory_practice
xp: 10
---
=== theory
`CREATE TABLE` defines a table: its name, and for every column a **name** and a **data type**. PostgreSQL is strict: a column only ever holds values of its type.
```sql
CREATE TABLE events (
  id          INTEGER,
  title       VARCHAR(100),
  price       NUMERIC(8, 2),
  is_free     BOOLEAN,
  event_date  DATE,
  created_at  TIMESTAMPTZ
);
```
The everyday types:

| Type | Holds | Example |
|---|---|---|
| `INTEGER` | whole numbers (about ±2 billion) | `42` |
| `NUMERIC(p, s)` | exact decimals: `p` digits total, `s` after the point. Use it for money | `12.50` |
| `TEXT` | text of any length | `'Live music'` |
| `VARCHAR(n)` | text up to `n` characters (longer is an error) | `'Jazz Night'` |
| `BOOLEAN` | `true` / `false` (shown as `t` / `f`) | `true` |
| `DATE` | a calendar date | `'2025-03-14'` |
| `TIMESTAMPTZ` | a moment in time, with time zone | `'2025-03-01 18:30:00+00'` |

Dates and timestamps are written as quoted strings in ISO format and PostgreSQL converts them. `NUMERIC(8, 2)` always stores two decimals, so `12.5` comes back as `12.50`. In PostgreSQL, `TEXT` is just as fast as `VARCHAR`. Use `VARCHAR(n)` only when you really want a length limit.

Add rows with `INSERT INTO table (columns) VALUES (...)`. You'll learn more about it later.
=== task
1. Create a table `events` with these columns, in this order: `id INTEGER`, `title VARCHAR(100)`, `description TEXT`, `price NUMERIC(8, 2)`, `is_free BOOLEAN`, `event_date DATE`, `created_at TIMESTAMPTZ`.
2. Insert one event: id `1`, title `Jazz Night`, description `Live music`, price `12.5`, not free, on `2025-03-14`, created at `2025-03-01 18:30:00+00`.
3. `SELECT * FROM events;`
=== hint
Separate the column definitions with commas inside `CREATE TABLE events ( ... );`. In the `INSERT`, write `false` for the boolean and put the date and timestamp in single quotes.
=== starter
CREATE TABLE events (
  id INTEGER
  -- add the other six columns
);
=== solution
CREATE TABLE events (
  id INTEGER,
  title VARCHAR(100),
  description TEXT,
  price NUMERIC(8, 2),
  is_free BOOLEAN,
  event_date DATE,
  created_at TIMESTAMPTZ
);

INSERT INTO events (id, title, description, price, is_free, event_date, created_at)
VALUES (1, 'Jazz Night', 'Live music', 12.5, false, '2025-03-14', '2025-03-01 18:30:00+00');

SELECT * FROM events;
=== tests
expr | Columns have the right names and types, in order | SELECT string_agg(column_name || ':' || data_type, ',' ORDER BY ordinal_position) = 'id:integer,title:character varying,description:text,price:numeric,is_free:boolean,event_date:date,created_at:timestamp with time zone' FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'events'
expr | title is VARCHAR(100) and price is NUMERIC(8, 2) | SELECT bool_and(CASE column_name WHEN 'title' THEN character_maximum_length = 100 ELSE numeric_precision = 8 AND numeric_scale = 2 END) FROM information_schema.columns WHERE table_name = 'events' AND column_name IN ('title', 'price') HAVING count(*) = 2
expr | VARCHAR(100) rejects a 101-character title | SELECT cq_rejects('INSERT INTO events (id, title) VALUES (2, repeat(''x'', 101))')
result | Shows the Jazz Night event | SELECT 1, 'Jazz Night'::varchar, 'Live music', 12.50::numeric(8,2), false, '2025-03-14'::date, '2025-03-01 18:30:00+00'::timestamptz;
