---
title: Dates, Times, and Intervals
kind: theory_practice
xp: 10
---
=== theory
PostgreSQL does real arithmetic with dates and times:
```sql
SELECT DATE '2025-03-10' - DATE '2025-03-01';      -- 9 (days, an integer)
SELECT DATE '2025-03-01' + 7;                      -- 2025-03-08
SELECT DATE '2025-01-31' + INTERVAL '1 month';     -- 2025-02-28 00:00:00
```
An **interval** is a length of time: `INTERVAL '2 hours'`, `INTERVAL '3 days'`, `INTERVAL '1 year 2 months'`.

Pull parts out or reformat:

| Expression | Result |
|---|---|
| `EXTRACT(YEAR FROM DATE '2025-03-14')` | `2025` (also `MONTH`, `DAY`, `DOW`, `HOUR`...) |
| `DATE_TRUNC('month', TIMESTAMPTZ '2025-03-14 10:00+00')` | `2025-03-01 00:00:00+00` |
| `TO_CHAR(DATE '2025-03-14', 'YYYY-MM')` | `2025-03` |
| `TO_CHAR(DATE '2025-03-14', 'Dy DD Mon')` | `Fri 14 Mar` |

`CURRENT_DATE` and `NOW()` give today's date and the current timestamp. They change every day, so the exercises here use fixed dates to keep answers stable.

`TIMESTAMPTZ` values are stored as an exact moment and shown in the session's time zone, which is UTC here (the `+00`).
=== task
`rentals` stores bike rentals. For each rental return:
1. `id`
2. `days`: how many days the bike was out (`returned_on - started_on`)
3. `due_on`: the due date, 3 days after `started_on`
4. `month`: the start month as text, formatted like `2025-03`

Order by `id`.
=== hint
`returned_on - started_on AS days, started_on + 3 AS due_on, TO_CHAR(started_on, 'YYYY-MM') AS month`
=== starter
SELECT id, started_on, returned_on
FROM rentals
ORDER BY id;
=== solution
SELECT id,
       returned_on - started_on AS days,
       started_on + 3 AS due_on,
       TO_CHAR(started_on, 'YYYY-MM') AS month
FROM rentals
ORDER BY id;
=== setup
CREATE TABLE rentals (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  bike TEXT NOT NULL,
  started_on DATE NOT NULL,
  returned_on DATE NOT NULL
);
INSERT INTO rentals (bike, started_on, returned_on) VALUES
  ('City-1', '2025-02-26', '2025-03-01'),
  ('Road-7', '2025-03-03', '2025-03-04'),
  ('City-2', '2025-03-15', '2025-03-22'),
  ('Kids-3', '2025-04-30', '2025-05-02');
=== tests
columns | Columns are id, days, due_on, month | id, days, due_on, month
result | Rental lengths, due dates and months | SELECT * FROM (VALUES (1, 3, DATE '2025-03-01', '2025-02'), (2, 1, DATE '2025-03-06', '2025-03'), (3, 7, DATE '2025-03-18', '2025-03'), (4, 2, DATE '2025-05-03', '2025-04')) AS t(id, days, due_on, month);
code | Uses TO_CHAR | /to_char\s*\(/i
