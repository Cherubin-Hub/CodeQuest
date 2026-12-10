---
title: Recap: Gym Membership Report
kind: mastery
xp: 25
gems: 5
---
=== theory
Quick recap of the chapter:

- `CASE WHEN ... THEN ... ELSE ... END` picks a value by condition, first match wins.
- Text: `UPPER`, `INITCAP`, `TRIM`, `||`, `SPLIT_PART`, `LEFT`, `REPLACE`, `LENGTH`.
- Dates: `date - date` gives days, `date + n` adds days, `EXTRACT(...)`, `TO_CHAR(d, 'YYYY-MM')`, `INTERVAL '1 month'`.
- Casts: `value::type`, such as `'42'::int` or `ts::date`. `generate_series` creates rows to fill gaps.

To compare against a fixed "today", write a date literal like `DATE '2025-06-01'` instead of `CURRENT_DATE`, so results never change.
=== task
Treat `2025-06-01` as today. From `members`, return:
1. `member`: the first name (the part of `full_name` before the first space) in UPPERCASE
2. `plan_code`: the first 3 letters of `plan`, uppercased (`gold` becomes `GOL`)
3. `days_left`: days from `2025-06-01` until `expires_on` (negative if already expired)
4. `status`: `expired` if `expires_on` is before `2025-06-01`, `renew soon` if it is within 30 days (`days_left` between 0 and 30), otherwise `active`

Order by `days_left`.
=== hint
`UPPER(SPLIT_PART(full_name, ' ', 1))`, `UPPER(LEFT(plan, 3))`, `expires_on - DATE '2025-06-01'`. Repeat that subtraction inside `CASE`, because you can't use a column alias in the same `SELECT`.
=== starter
-- member | plan_code | days_left | status
=== solution
SELECT UPPER(SPLIT_PART(full_name, ' ', 1)) AS member,
       UPPER(LEFT(plan, 3)) AS plan_code,
       expires_on - DATE '2025-06-01' AS days_left,
       CASE
         WHEN expires_on < DATE '2025-06-01' THEN 'expired'
         WHEN expires_on - DATE '2025-06-01' <= 30 THEN 'renew soon'
         ELSE 'active'
       END AS status
FROM members
ORDER BY days_left;
=== setup
CREATE TABLE members (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name TEXT NOT NULL,
  plan TEXT NOT NULL,
  expires_on DATE NOT NULL
);
INSERT INTO members (full_name, plan, expires_on) VALUES
  ('Nora Quinn', 'gold', '2025-06-20'),
  ('Ivan Petrov', 'basic', '2025-05-15'),
  ('Ama Owusu', 'silver', '2025-09-01'),
  ('Leo Rossi', 'gold', '2025-07-01'),
  ('Kai Tanaka', 'basic', '2025-06-01');
=== tests
code | Uses CASE | /\bcase\b/i
columns | Columns are member, plan_code, days_left, status | member, plan_code, days_left, status
result | Membership report ordered by days left | SELECT * FROM (VALUES ('IVAN', 'BAS', -17, 'expired'), ('KAI', 'BAS', 0, 'renew soon'), ('NORA', 'GOL', 19, 'renew soon'), ('LEO', 'GOL', 30, 'renew soon'), ('AMA', 'SIL', 92, 'active')) AS t(member, plan_code, days_left, status);
